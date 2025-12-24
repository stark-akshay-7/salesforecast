-- Sales Forecast Agent - Database Setup Script
-- Run this script to create the database and tables

-- Create database
CREATE DATABASE IF NOT EXISTS sales_forecast
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE sales_forecast;

-- ============================================
-- CORE TABLES
-- ============================================

-- Sales Records Table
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
    INDEX idx_region (region),
    INDEX idx_year_month (sale_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Context Annotations Table (The "Why" behind sales changes)
CREATE TABLE IF NOT EXISTS sales_context (
    id INT PRIMARY KEY AUTO_INCREMENT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    context_type ENUM(
        'price_change', 
        'demand_spike', 
        'demand_drop',
        'seasonal', 
        'external_event', 
        'promotion',
        'supply_issue', 
        'competition', 
        'new_product', 
        'market_expansion'
    ) NOT NULL,
    description TEXT,
    impact_percentage DECIMAL(6,2) COMMENT 'Positive or negative percentage impact on sales',
    affected_products JSON COMMENT 'Array of product IDs affected',
    affected_regions JSON COMMENT 'Array of region names affected',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_dates (start_date, end_date),
    INDEX idx_type (context_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Price History Table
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Products Table (for filtering)
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    base_price DECIMAL(12,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Regions Table (for filtering)
CREATE TABLE IF NOT EXISTS regions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    country VARCHAR(100) DEFAULT 'India',
    is_active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Insert sample products
INSERT INTO products (name, category, base_price) VALUES
('Product A', 'Electronics', 25000),
('Product B', 'Electronics', 35000),
('Product C', 'Home Appliances', 15000),
('Product D', 'Home Appliances', 20000),
('Product E', 'Accessories', 5000);

-- Insert sample regions
INSERT INTO regions (name, country) VALUES
('Tamil Nadu', 'India'),
('Karnataka', 'India'),
('Kerala', 'India'),
('Andhra Pradesh', 'India'),
('Maharashtra', 'India'),
('Delhi', 'India');

-- ============================================
-- USEFUL VIEWS
-- ============================================

-- Monthly Sales Summary View
CREATE OR REPLACE VIEW v_monthly_sales AS
SELECT 
    DATE_FORMAT(sale_date, '%Y-%m') as month,
    YEAR(sale_date) as year,
    MONTH(sale_date) as month_num,
    SUM(total_amount) as total_sales,
    SUM(quantity) as total_quantity,
    AVG(unit_price) as avg_price,
    COUNT(*) as transaction_count
FROM sales_records
GROUP BY DATE_FORMAT(sale_date, '%Y-%m'), YEAR(sale_date), MONTH(sale_date);

-- Yearly Sales Summary View
CREATE OR REPLACE VIEW v_yearly_sales AS
SELECT 
    YEAR(sale_date) as year,
    SUM(total_amount) as total_sales,
    SUM(quantity) as total_quantity,
    COUNT(*) as transaction_count,
    AVG(total_amount) as avg_transaction
FROM sales_records
GROUP BY YEAR(sale_date);

-- Active Contexts View
CREATE OR REPLACE VIEW v_active_contexts AS
SELECT * FROM sales_context
WHERE end_date >= CURDATE()
ORDER BY start_date;

-- ============================================
-- STORED PROCEDURES
-- ============================================

DELIMITER //

-- Procedure to get monthly forecast data
CREATE PROCEDURE IF NOT EXISTS sp_get_monthly_forecast(
    IN p_year INT,
    IN p_years_back INT
)
BEGIN
    SELECT 
        MONTH(sale_date) as month,
        AVG(total_amount) as avg_sales,
        STDDEV(total_amount) as std_dev,
        MIN(total_amount) as min_sales,
        MAX(total_amount) as max_sales,
        COUNT(*) as sample_count
    FROM sales_records
    WHERE sale_date >= DATE_SUB(CONCAT(p_year, '-01-01'), INTERVAL p_years_back YEAR)
      AND sale_date < CONCAT(p_year, '-01-01')
    GROUP BY MONTH(sale_date)
    ORDER BY month;
END //

-- Procedure to calculate YoY growth
CREATE PROCEDURE IF NOT EXISTS sp_calculate_yoy_growth(
    IN p_current_year INT
)
BEGIN
    DECLARE current_total DECIMAL(14,2);
    DECLARE previous_total DECIMAL(14,2);
    DECLARE growth_rate DECIMAL(6,2);
    
    SELECT COALESCE(SUM(total_amount), 0) INTO current_total
    FROM sales_records WHERE YEAR(sale_date) = p_current_year;
    
    SELECT COALESCE(SUM(total_amount), 0) INTO previous_total
    FROM sales_records WHERE YEAR(sale_date) = p_current_year - 1;
    
    IF previous_total > 0 THEN
        SET growth_rate = ((current_total - previous_total) / previous_total) * 100;
    ELSE
        SET growth_rate = 0;
    END IF;
    
    SELECT 
        p_current_year as year,
        current_total,
        previous_total,
        growth_rate as yoy_growth_percent;
END //

DELIMITER ;

-- ============================================
-- GRANT PERMISSIONS (adjust user as needed)
-- ============================================
-- GRANT ALL PRIVILEGES ON sales_forecast.* TO 'your_user'@'localhost';
-- FLUSH PRIVILEGES;
