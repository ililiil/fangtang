FROM python:3.9-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    default-libmysqlclient-dev \
    pkg-config \
    curl \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /app/uploads && chmod 755 /app/uploads

COPY app.py .
COPY key_manager.py .
COPY db_manager.py .
COPY init_mysql_db.py .
COPY requirements.txt .

RUN pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple && \
    pip install --no-cache-dir -r requirements.txt --timeout 120 --retries 5

COPY .env /app/.env

EXPOSE 5001

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5001/health || exit 1

CMD ["sh", "-c", "python init_mysql_db.py && python app.py"]
