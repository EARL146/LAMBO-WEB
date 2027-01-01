<!doctype html>
<html lang="en" data-theme="black">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <title>LAMBO WEB — Creative Engineering, Services & Full-Stack Systems</title>
    <link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/assets/typography.css?v={{ filemtime(public_path('assets/typography.css')) }}" />
    <link rel="stylesheet" href="/assets/studio.css?v={{ filemtime(public_path('assets/studio.css')) }}" />
    <link rel="stylesheet" href="/assets/studio-ui.css?v={{ filemtime(public_path('assets/studio-ui.css')) }}" />
    <link rel="stylesheet" href="/assets/live-demos.css?v={{ filemtime(public_path('assets/live-demos.css')) }}" />
    <link rel="stylesheet" href="/assets/product-gallery.css?v={{ filemtime(public_path('assets/product-gallery.css')) }}" />
    <link rel="stylesheet" href="/assets/project-work.css?v={{ filemtime(public_path('assets/project-work.css')) }}" />
    <link rel="stylesheet" href="/assets/project-samples.css?v={{ filemtime(public_path('assets/project-samples.css')) }}" />
    <link rel="stylesheet" href="/assets/client-journey.css?v={{ filemtime(public_path('assets/client-journey.css')) }}" />
    <link rel="stylesheet" href="/assets/visitor-pages.css?v={{ filemtime(public_path('assets/visitor-pages.css')) }}" />
    <script type="importmap">
      {"imports":{
        "/assets/product-gallery.js":"/assets/product-gallery.js?v={{ filemtime(public_path('assets/product-gallery.js')) }}",
        "/assets/project-work.js":"/assets/project-work.js?v={{ filemtime(public_path('assets/project-work.js')) }}",
        "/assets/project-samples.js":"/assets/project-samples.js?v={{ filemtime(public_path('assets/project-samples.js')) }}",
        "/assets/client-journey.js":"/assets/client-journey.js?v={{ filemtime(public_path('assets/client-journey.js')) }}",
        "/assets/visitor-forms.js":"/assets/visitor-forms.js?v={{ filemtime(public_path('assets/visitor-forms.js')) }}",
        "/assets/studio-ui.js":"/assets/studio-ui.js?v={{ filemtime(public_path('assets/studio-ui.js')) }}",
        "/assets/live-demos.js":"/assets/live-demos.js?v={{ filemtime(public_path('assets/live-demos.js')) }}"
      }}
    </script>
  </head>
  <body class="bg-[#08090B] text-[#F4F4F0] antialiased">
    <div id="root"></div>
    <script>
      window.__LW_BOOT__ = @json($boot);
      @if(!empty($route))
        if (!window.location.hash) window.location.hash = @json($route);
      @endif
    </script>
    <script type="module" src="/assets/studio.js?v={{ filemtime(public_path('assets/studio.js')) }}"></script>
  </body>
</html>
