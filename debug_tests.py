import os
import subprocess
import sys

def run_tests():
    print("Running tests with full output capture...")
    try:
        result = subprocess.run(
            [sys.executable, "manage.py", "test", "salwa", "-v", "2"],
            capture_output=True,
            text=True,
            check=False
        )
        print("--- STDOUT ---")
        print(result.stdout)
        print("--- STDERR ---")
        print(result.stderr)
        print(f"Exit Code: {result.returncode}")
    except Exception as e:
        print(f"Error running tests: {e}")

if __name__ == "__main__":
    run_tests()
