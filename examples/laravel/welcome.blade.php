{{-- Laravel Blade / Livewire. public/vendor/nexui ga dist/ ni nusxalang yoki CDN ishlating. --}}
@php($nx = require base_path('vendor/nexui/dist/tokens/php/nexui-tokens.php'))
<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}" data-nx-theme="auto">
<head>
  <link rel="stylesheet" href="{{ asset('vendor/nexui/css/nexui.min.css') }}">
  <meta name="theme-color" content="{{ $nx['theme']['light']['primary'] }}">
</head>
<body>
  <main class="nx-container nx-py-8">
    @if (session('status'))
      <div class="nx-alert nx-alert-success">{{ session('status') }}</div>
    @endif
    <form method="POST" class="nx-card nx-card-body">@csrf
      <div class="nx-field"><label class="nx-label" for="name">{{ __('Name') }}</label><input id="name" name="name" class="nx-input @error('name') is-invalid @enderror"></div>
      <button class="nx-btn nx-btn-primary">{{ __('Save') }}</button>
    </form>
  </main>
  {{-- Livewire/HTMX qayta chizsa ham ishlaydi: event delegation --}}
  <script src="{{ asset('vendor/nexui/js/nexui.min.js') }}" data-nx-locale="{{ app()->getLocale() }}"></script>
</body>
</html>
