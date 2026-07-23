import os
import sys
import django
from django.test.utils import get_runner
from django.conf import settings

def run_tests_internally():
    os.environ['DJANGO_SETTINGS_MODULE'] = 'Salwa_ae.settings'
    django.setup()
    TestRunner = get_runner(settings)
    test_runner = TestRunner(verbosity=2, interactive=False, failfast=False)
    
    # We want to catch the error so we can print the traceback
    import unittest
    try:
        failures = test_runner.run_tests(["salwa"])
        print(f"Tests finished with {failures} failures.")
    except Exception as e:
        print("EXCEPTION OCCURRED DURING TEST RUN:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    run_tests_internally()
