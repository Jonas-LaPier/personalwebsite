---
layout: default
title: CV
nav: cv
permalink: /cv/
---
<header class="page-head">
  <p class="eyebrow">Background</p>
  <h1>Curriculum vitae</h1>
  {% if site.resume_url != '' %}<a class="button" href="{{ site.resume_url | relative_url }}">Download PDF</a>{% endif %}
</header>

{% comment %} Each section starts collapsed to its heading. Hovering (or keyboard focus) expands the whole section; on touch screens, tapping the heading toggles it. {% endcomment %}
<div class="cv-sections">
{% for section in site.data.cv %}
<section class="cv-section">
  <h2><button class="cv-toggle" type="button" aria-expanded="false" aria-controls="cv-body-{{ forloop.index }}">{{ section.title }}</button></h2>
  <div>
    <p class="cv-count">{{ section.items.size }} {% if section.items.size == 1 %}entry{% else %}entries{% endif %}</p>
    <div class="cv-body" id="cv-body-{{ forloop.index }}">
      <div class="cv-inner">
        {% for item in section.items %}{% include cv-item.html item=item %}{% endfor %}
      </div>
    </div>
  </div>
</section>
{% endfor %}
</div>
<script>
(function () {
  var touch = window.matchMedia('(hover: none)');
  document.querySelectorAll('.cv-section').forEach(function (section) {
    var button = section.querySelector('.cv-toggle');
    function set(open) { section.classList.toggle('open', open); button.setAttribute('aria-expanded', String(open)); }
    section.addEventListener('mouseenter', function () { if (!touch.matches) button.setAttribute('aria-expanded', 'true'); });
    section.addEventListener('mouseleave', function () { if (!touch.matches && !section.classList.contains('open')) button.setAttribute('aria-expanded', 'false'); });
    button.addEventListener('click', function () { set(!section.classList.contains('open')); });
  });
})();
</script>
