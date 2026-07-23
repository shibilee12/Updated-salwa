import os
import django

# Set environment variable BEFORE any other imports
os.environ['DJANGO_SETTINGS_MODULE'] = 'Salwa_ae.settings'
django.setup()

from django.test import RequestFactory
from salwa.views import studio_portfolio

def test_view_directly():
    print("Testing studio_portfolio view directly...")
    factory = RequestFactory()
    request = factory.get('/business/studio/portfolio/')
    
    try:
        response = studio_portfolio(request)
        print(f"Response Status Code: {response.status_code}")
        if response.status_code != 200:
            print("Response Content (Partial):")
            print(response.content[:1000])
    except Exception as e:
        print("EXCEPTION IN VIEW:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_view_directly()
