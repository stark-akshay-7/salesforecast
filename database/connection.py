"""
Database connection module
Supports MySQL with async operations
"""

import os
from typing import Optional
import aiomysql
from dotenv import load_dotenv

load_dotenv()

# Connection pool
pool: Optional[aiomysql.Pool] = None

# Database configuration from environment
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", 3306)),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "db": os.getenv("DB_NAME", "sales_forecast"),
    "autocommit": True,
    "charset": "utf8mb4"
}

async def init_db():
    """Initialize database connection pool"""
    global pool
    try:
        pool = await aiomysql.create_pool(
            **DB_CONFIG,
            minsize=5,
            maxsize=20
        )
        print(f"✅ Connected to MySQL database: {DB_CONFIG['db']}")
        
        # Create tables if they don't exist
        await create_tables()
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        raise

async def close_db():
    """Close database connection pool"""
    global pool
    if pool:
        pool.close()
        await pool.wait_closed()
        print("Database connection closed")

async def get_pool() -> aiomysql.Pool:
    """Get database connection pool"""
    if pool is None:
        await init_db()
    return pool

async def execute_query(query: str, params: tuple = None, fetch: bool = True):
    """Execute a query and optionally fetch results"""
    db_pool = await get_pool()
    async with db_pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cursor:
            await cursor.execute(query, params)
            if fetch:
                return await cursor.fetchall()
            return cursor.lastrowid

async def execute_many(query: str, params_list: list):
    """Execute multiple inserts"""
    db_pool = await get_pool()
    async with db_pool.acquire() as conn:
        async with conn.cursor() as cursor:
            await cursor.executemany(query, params_list)
            return cursor.rowcount

async def create_tables():
    """Create required tables if they don't exist"""
    
    sales_table = """
    CREATE TABLE IF NOT EXISTS sales_records (
        id INT PRIMARY KEY AUTO_INCREMENT,
        sale_date DATE NOT NULL,
        product_id INT,
        product_name VARCHAR(255),
        quantity INT DEFAULT 1,
        unit_price DECIMAL(12,2),
        total_amount DECIMAL(14,2) NOT NULL,
        region VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_sale_date (sale_date),
        INDEX idx_product (product_id),
        INDEX idx_region (region)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
    
    context_table = """
    CREATE TABLE IF NOT EXISTS sales_context (
        id INT PRIMARY KEY AUTO_INCREMENT,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        context_type ENUM(
            'price_change', 'demand_spike', 'demand_drop',
            'seasonal', 'external_event', 'promotion',
            'supply_issue', 'competition', 'new_product', 'market_expansion'
        ) NOT NULL,
        description TEXT,
        impact_percentage DECIMAL(6,2),
        affected_products JSON,
        affected_regions JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_dates (start_date, end_date),
        INDEX idx_type (context_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
    
    price_history_table = """
    CREATE TABLE IF NOT EXISTS price_history (
        id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT,
        product_name VARCHAR(255),
        old_price DECIMAL(12,2),
        new_price DECIMAL(12,2),
        change_date DATE,
        reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_product (product_id),
        INDEX idx_date (change_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
    
    products_table = """
    CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        base_price DECIMAL(12,2),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
    
    regions_table = """
    CREATE TABLE IF NOT EXISTS regions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL UNIQUE,
        country VARCHAR(100) DEFAULT 'India',
        is_active BOOLEAN DEFAULT TRUE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
    
    db_pool = await get_pool()
    async with db_pool.acquire() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(sales_table)
            await cursor.execute(context_table)
            await cursor.execute(price_history_table)
            await cursor.execute(products_table)
            await cursor.execute(regions_table)
    
    print("✅ Database tables created/verified")
