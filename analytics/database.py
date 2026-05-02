from sqlalchemy import create_engine, text

connection_string = (
    "mssql+pyodbc://localhost\\SQLEXPRESS/SalesInventoryDB"
    "?driver=ODBC+Driver+17+for+SQL+Server"
    "&trusted_connection=yes"
)

engine = create_engine(connection_string)

def get_connection():
    return engine.connect()

def test_connection():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception as e:
        print(f"Connection error: {e}")
        return False