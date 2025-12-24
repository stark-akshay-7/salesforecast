# Sales Forecast Agent - Backend

A FastAPI-based backend for sales forecasting using statistical analysis and context-aware predictions. **No machine learning required** - uses historical averages, trends, and annotated context.

## 🎯 Core Concept

This agent forecasts future sales by:
1. **Analyzing historical sales data** - Calculates monthly averages, medians, and confidence intervals
2. **Applying context annotations** - Uses the "why" behind sales fluctuations (festivals, promotions, price changes)
3. **Adding trend analysis** - Incorporates year-over-year growth patterns

## 📁 Project Structure

```
backend/
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── api/                   # API route handlers
│   ├── forecast.py        # Forecast generation endpoints
│   ├── sales.py           # Historical sales data endpoints
│   ├── contexts.py        # Context annotation CRUD
│   ├── filters.py         # Filter options (products, regions, years)
│   └── import_data.py     # Data import endpoints
├── core/                  # Business logic
│   └── forecast_engine.py # The forecasting agent
├── database/              # Database layer
│   ├── connection.py      # MySQL connection pool
│   └── setup.sql          # Database initialization script
└── models/                # Pydantic schemas
    └── schemas.py         # Request/response models
```

## 🚀 Quick Start

### 1. Prerequisites

- Python 3.10+
- MySQL 8.0+
- pip or pipenv

### 2. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Run the setup script
source /path/to/backend/database/setup.sql
```

### 3. Environment Configuration

```bash
# Copy example env file
cp .env.example .env

# Edit with your database credentials
nano .env
```

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=sales_forecast
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Server

```bash
# Development
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### 6. Generate Sample Data (Optional)

```bash
curl -X POST http://localhost:8000/api/import/sample-data
```

## 📡 API Endpoints

### Forecast

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/forecast/{year}` | Generate forecast for a year |
| GET | `/api/forecast/{year}/summary` | Get dashboard summary stats |
| GET | `/api/forecast/{year}/chart-data` | Get formatted chart data |
| POST | `/api/forecast/compare` | Compare multiple years |

### Sales Data

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales/historical` | Get historical sales by month |
| GET | `/api/sales/monthly/{year}/{month}` | Get monthly breakdown |
| GET | `/api/sales/summary/{year}` | Get yearly summary |
| GET | `/api/sales/raw` | Get raw sales records |

### Context Annotations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/context` | List all contexts |
| GET | `/api/context/{id}` | Get specific context |
| POST | `/api/context` | Create new context |
| PUT | `/api/context/{id}` | Update context |
| DELETE | `/api/context/{id}` | Delete context |
| GET | `/api/context/types/list` | Get context type options |

### Data Import

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/import/json` | Import from JSON array |
| POST | `/api/import/csv` | Import from CSV file |
| POST | `/api/import/bulk` | Bulk import with flexible schema |
| POST | `/api/import/sample-data` | Generate test data |
| DELETE | `/api/import/clear` | Clear all sales data |

### Filters

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/filters/products` | Get product list |
| GET | `/api/filters/regions` | Get region list |
| GET | `/api/filters/years` | Get available years |
| GET | `/api/filters/all` | Get all filter options |

## 📊 How the Forecast Works

### Statistical Baseline

```python
# For each month (1-12), across all historical years:
average = mean(monthly_sales)
std_dev = standard_deviation(monthly_sales)
confidence_low = average - (std_dev * 1.5)
confidence_high = average + (std_dev * 1.5)
```

### Context Adjustments

When you add a context annotation like:
- **Type**: Seasonal
- **Period**: January 10-20
- **Impact**: +18.5%
- **Description**: "Pongal festival"

The forecast automatically adjusts January's prediction:
```python
adjusted_average = baseline_average * (1 + 0.185)
```

### Trend Analysis

Year-over-year growth is calculated and applied:
```python
yoy_growth = (current_year_total - previous_year_total) / previous_year_total
trend_adjusted = average * (1 + yoy_growth)
```

## 🔧 Context Types

| Type | Use Case |
|------|----------|
| `price_change` | Product price increases/decreases |
| `demand_spike` | Unexpected high demand |
| `demand_drop` | Unexpected low demand |
| `seasonal` | Festivals, holidays, weather |
| `external_event` | Economic changes, pandemic |
| `promotion` | Discounts, offers, campaigns |
| `supply_issue` | Stock shortage, logistics |
| `competition` | Competitor actions |
| `new_product` | New product launch |
| `market_expansion` | New region/segment entry |

## 🔗 Frontend Integration

The frontend should call these endpoints:

```javascript
// Get forecast data
const forecast = await fetch('/api/forecast/2025');

// Get summary for dashboard cards
const summary = await fetch('/api/forecast/2025/summary');

// Get contexts list
const contexts = await fetch('/api/context');

// Create new context
await fetch('/api/context', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    start_date: '2025-01-10',
    end_date: '2025-01-20',
    context_type: 'seasonal',
    description: 'Pongal festival',
    impact_percentage: 18.5,
    affected_regions: ['Tamil Nadu']
  })
});
```

## 📝 API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🛠️ Development

### Running Tests

```bash
pytest tests/ -v
```

### Code Formatting

```bash
black .
isort .
```

## 📄 License

MIT
