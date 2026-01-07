import os

# Create all necessary directories
directories = [
    "backend/app/api/endpoints",
    "backend/app/api/dependencies",
    "backend/app/core",
    "backend/app/db",
    "backend/app/models",
    "backend/app/schemas",
    "backend/app/services",
    "backend/app/utils",
    "backend/tests",
    "backend/alembic/versions",
    "frontend/static/css",
    "frontend/static/js",
    "frontend/static/images",
    "frontend/templates/admin",
    "frontend/templates/employer",
    "frontend/templates/seeker",
    "frontend/templates/partials",
    "docs",
]

base_path = os.path.dirname(os.path.abspath(__file__))

for directory in directories:
    dir_path = os.path.join(base_path, directory)
    os.makedirs(dir_path, exist_ok=True)
    print(f"✓ Created: {directory}")

# Create __init__.py files
init_files = [
    "backend/app/__init__.py",
    "backend/app/api/__init__.py",
    "backend/app/api/endpoints/__init__.py",
    "backend/app/api/dependencies/__init__.py",
    "backend/app/core/__init__.py",
    "backend/app/db/__init__.py",
    "backend/app/models/__init__.py",
    "backend/app/schemas/__init__.py",
    "backend/app/services/__init__.py",
    "backend/app/utils/__init__.py",
    "backend/tests/__init__.py",
]

for init_file in init_files:
    file_path = os.path.join(base_path, init_file)
    with open(file_path, 'w') as f:
        f.write("")
    print(f"✓ Created: {init_file}")

print("\n✅ Project structure created successfully!")
