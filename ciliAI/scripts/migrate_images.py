#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
图片数据迁移脚本
将数据库中的 Base64 图片数据迁移到文件系统
"""
import os
import sys
import base64
import uuid
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

DB_TYPE = os.getenv('DB_TYPE', 'sqlite')
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'uploads')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def get_db_connection():
    if DB_TYPE == 'mysql':
        import pymysql
        return pymysql.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            port=int(os.getenv('DB_PORT', 3306)),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'ciliai'),
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
    else:
        import sqlite3
        conn = sqlite3.connect(os.getenv('DB_PATH', 'fangtang.db'))
        conn.row_factory = sqlite3.Row
        return conn

def is_base64_image(data):
    if not data or not isinstance(data, str):
        return False
    return data.startswith('data:image')

def save_base64_to_file(base64_data, prefix='migrated'):
    try:
        header, encoded = base64_data.split(',', 1)
        
        if 'image/' in header:
            file_ext = header.split('image/')[1].split(';')[0]
        elif 'jpeg' in header:
            file_ext = 'jpg'
        elif 'png' in header:
            file_ext = 'png'
        elif 'webp' in header:
            file_ext = 'webp'
        else:
            file_ext = 'jpg'
        
        file_data = base64.b64decode(encoded)
        
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        random_suffix = uuid.uuid4().hex[:8]
        filename = f"{prefix}_{timestamp}_{random_suffix}.{file_ext}"
        
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        with open(filepath, 'wb') as f:
            f.write(file_data)
        
        print(f"  [OK] 保存图片: {filename} ({len(file_data)} bytes)")
        return f"/uploads/{filename}"
        
    except Exception as e:
        print(f"  [ERROR] 保存图片失败: {e}")
        return None

def migrate_table(conn, table_name, image_fields, id_field='id'):
    cursor = conn.cursor()
    
    fields_str = ', '.join([id_field] + image_fields)
    cursor.execute(f"SELECT {fields_str} FROM {table_name}")
    rows = cursor.fetchall()
    
    migrated_count = 0
    
    for row in rows:
        row_dict = dict(row) if not isinstance(row, dict) else row
        row_id = row_dict[id_field]
        updates = {}
        
        for field in image_fields:
            value = row_dict.get(field, '')
            if is_base64_image(value):
                print(f"迁移 {table_name}.{id_field}={row_id} 的 {field}...")
                new_path = save_base64_to_file(value, f"{table_name}_{field}")
                if new_path:
                    updates[field] = new_path
                    migrated_count += 1
        
        if updates:
            set_clause = ', '.join([f"{k} = %s" for k in updates.keys()])
            values = list(updates.values()) + [row_id]
            cursor.execute(f"UPDATE {table_name} SET {set_clause} WHERE {id_field} = %s", values)
    
    conn.commit()
    return migrated_count

def main():
    print("=" * 60)
    print("图片数据迁移脚本")
    print("=" * 60)
    print(f"数据库类型: {DB_TYPE}")
    print(f"上传目录: {UPLOAD_FOLDER}")
    print()
    
    conn = get_db_connection()
    
    total_migrated = 0
    
    tables_to_migrate = [
        ('advertisements', ['image']),
        ('projects', ['cover_image']),
        ('ip_works', ['image', 'qr_code']),
        ('orders', ['image', 'qrcode']),
        ('users', ['avatar']),
    ]
    
    for table_name, image_fields in tables_to_migrate:
        print(f"\n处理表: {table_name}")
        print("-" * 40)
        try:
            count = migrate_table(conn, table_name, image_fields)
            total_migrated += count
            print(f"  迁移完成: {count} 个图片字段")
        except Exception as e:
            print(f"  [ERROR] 迁移失败: {e}")
    
    conn.close()
    
    print()
    print("=" * 60)
    print(f"迁移完成! 共迁移 {total_migrated} 个图片字段")
    print("=" * 60)

if __name__ == '__main__':
    main()
