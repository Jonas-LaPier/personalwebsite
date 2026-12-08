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

{% comment %} Each section starts collapsed to its heading. Hovering (or keyboard focus) expands the whole section; clicking the heading or caret opens or closes it manually. {% endcomment %}
<div class="cv-sections">
{% for section in site.data.cv %}
<section class="cv-section">
  <h2><button class="cv-toggle" type="button" aria-expanded="false" aria-controls="cv-body-{{ forloop.index }}">{% assign words = section.title | split: " " %}{% for w in words %}{% if forloop.last %}<span class="cv-last">{{ w }}</span>{% else %}{{ w }} {% endif %}{% endfor %}</button></h2>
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
  // Hover (or keyboard focus) previews a section. Clicking its heading or caret
  // takes manual control: it stays open, or stays shut even when hovered.
  document.querySelectorAll('.cv-section').forEach(function (section) {
    var button = section.querySelector('.cv-toggle');
    function shown() {
      if (section.classList.contains('open')) return true;
      if (section.classList.contains('closed')) return false;
      return section.matches(':hover') && matchMedia('(hover: hover)').matches || section.matches(':has(:focus-visible)');
    }
    function sync() { button.setAttribute('aria-expanded', String(shown())); }
    ['mouseenter', 'mouseleave', 'focusin', 'focusout'].forEach(function (ev) {
      section.addEventListener(ev, function () { setTimeout(sync); });
    });
    button.addEventListener('click', function () {
      var open = !shown();
      section.classList.toggle('open', open);
      section.classList.toggle('closed', !open);
      sync();
    });
  });
})();
</script>
