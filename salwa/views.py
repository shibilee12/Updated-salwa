import os
from urllib.parse import quote
from django.conf import settings
from django.http import FileResponse, Http404
from django.views.decorators.clickjacking import xframe_options_exempt
from django.shortcuts import render
from django.core.cache import cache
from .models import Item

# Helper for WhatsApp URLs
def _whatsapp_url(text):
    num = getattr(settings, 'CONTACT_WHATSAPP_NUMBER', '').replace('+', '').replace(' ', '')
    return f'https://wa.me/{num}?text={quote(text)}' if num else '#'

STUDIO_BRANCHES = [
    {'name': 'Branch 1', 'address': 'Address to be added.', 'enquiry_url': _whatsapp_url('Hi, I would like to enquire about Salwa Studio - Branch 1.')},
    {'name': 'Branch 2', 'address': 'Address to be added.', 'enquiry_url': _whatsapp_url('Hi, I would like to enquire about Salwa Studio - Branch 2.')},
    {'name': 'Branch 3', 'address': 'Address to be added.', 'enquiry_url': _whatsapp_url('Hi, I would like to enquire about Salwa Studio - Branch 3.')},
    {'name': 'Branch 4', 'address': 'Address to be added.', 'enquiry_url': _whatsapp_url('Hi, I would like to enquire about Salwa Studio - Branch 4.')},
]

BUSINESS_CONFIG = {
    'studio': {
        'template': 'business/studio.html',
        'background': 'images/bg_studio.jpg',
        'title': 'Salwa Studio',
        'theme': 'studio',
    },
    'perfumes': {
        'template': 'business/perfumes.html',
        'background': 'images/bg_perfumes.jpg',
        'title': 'Salwa Perfumes',
        'theme': 'perfumes',
    },
    'cafe': {
        'template': 'business/cafe.html',
        'background': 'images/bg_cafe.jpg',
        'title': 'Salwa Café',
        'theme': 'cafe',
    },
    'electricals': {
        'template': 'business/electricals.html',
        'background': 'images/bg_electricals.jpg',
        'title': 'Salwa Electricals',
        'theme': 'electricals',
    },
    'bookshop': {
        'template': 'business/bookshop.html',
        'background': 'images/bg_bookshop.jpg',
        'title': 'Salwa Bookshop',
        'theme': 'bookshop',
    }
}

def home(request):
    return render(request, 'home2.html')

def about(request):
    return render(request, 'about.html')

def careers(request):
    return render(request, 'careers.html')

def contact(request):
    return render(request, 'contact.html')

def business_page(request, business):
    config = BUSINESS_CONFIG.get(business)
    if not config:
        raise Http404('Division not found')

    items = Item.objects.filter(business_type=business)
    context = {
        'items': items,
        'background': config['background'],
        'business_title': config['title'],
        'business_slug': business,
        'theme': config.get('theme', business),
    }
    if business == 'studio':
        context['studio_branches'] = STUDIO_BRANCHES
    return render(request, config['template'], context)

def studio_portfolio(request):
    """
    View to display the studio portfolio gallery.
    Scans static/studio/photos for images and passes their paths to the template.
    Uses caching to avoid redundant disk I/O.
    """
    cache_key = 'studio_portfolio_photos'
    photos = cache.get(cache_key)
    
    if photos is None:
        photo_dir = os.path.join(settings.BASE_DIR, 'static', 'studio', 'photos')
        photos = []
        
        if os.path.exists(photo_dir):
            for root, dirs, files in os.walk(photo_dir):
                for file in files:
                    if file.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.gif')):
                        rel_path = os.path.relpath(os.path.join(root, file), os.path.join(settings.BASE_DIR, 'static'))
                        photos.append(rel_path.replace('\\', '/'))
        
        # Cache for 5 minutes (300 seconds)
        cache.set(cache_key, photos, 300)
    
    context = {
        'photos': photos,
        'business_title': 'Studio Portfolio',
        'theme': 'studio',
    }
    return render(request, 'business/studio_portfolio.html', context)

@xframe_options_exempt
def serve_cafe_menu(request):
    """Serve the cafe menu PDF stably."""
    pdf_path = os.path.join(settings.BASE_DIR, 'templates', 'cafemenu.pdf')
    if not os.path.isfile(pdf_path):
        raise Http404('Menu not found')
    
    # Do not use 'with' block here to keep file open for FileResponse
    f = open(pdf_path, 'rb')
    response = FileResponse(f, content_type='application/pdf')
    response['Content-Disposition'] = 'inline; filename="cafemenu.pdf"'
    return response
