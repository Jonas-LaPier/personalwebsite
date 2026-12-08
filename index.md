---
layout: default
nav: about
---
<section class="hero">
  <div>
    <p class="eyebrow">Hello, I’m</p>
    <h1>{{ site.title }}.</h1>
    <p class="tagline">Environmental chemistry, computational chemistry, and sometimes other stuff too</p>
    <p class="hero-links">
      {% if site.email != '' %}<a href="mailto:{{ site.email }}">Email</a>{% endif %}
      {% if site.linkedin_url != '' %}<a href="{{ site.linkedin_url }}" target="_blank" rel="noopener">LinkedIn ↗</a>{% endif %}
    </p>
  </div>
  {% if site.portrait != '' %}
    <div class="portrait-wrap">
      <img class="portrait" src="{{ site.portrait | relative_url }}" alt="Portrait of {{ site.title }}">
    </div>
  {% else %}
    <div class="portrait placeholder" aria-hidden="true">{{ site.title | slice: 0 }}</div>
  {% endif %}
</section>

<div class="molecule-field" aria-hidden="true"></div>

<section class="about-grid">
  <h2>About me</h2>
  <div class="prose">
    <p>I am currently wrapping up my PhD in Environmental Engineering here at Stanford. My mission in life is to tackle the problem of toxic chemicals and prevent the chronic health issues they cause.</p>
    <p>My PhD work has focused on the electrochemical degradation of halogenated aromatics and PFAS water treatment using novel ion exchange resins. Prior to graduate school I worked at the Green Science Policy Institute with Dr. Arlene Blum on projects related to PFAS textile treatments, quaternary ammonium compounds, and halogenated flame retardants. As an undergrad at Harvard I worked on machine learning predictions of groundwater heavy metals in Dr. Elsie Sunderland’s group. I also interned at the Pacific Northwest National Lab and worked on data analysis for their Hanford Site pump and treat system with mentorship from Christian Johnson.</p>
    <p>In addition to analytical and organic chemistry skills developed in the lab, I have also invested significant effort into learning physical and computational chemistry. By selectively ignoring some of the normal graduate coursework requirements (don’t tell my advisor, I think he signed it without looking), I took classes focusing on computational chemistry, quantum chemistry, electrochemistry, statistical mechanics, and molecular thermodynamics. My goal was to extend my education into the fields of physical/computational chemistry and bring those techniques back with me into the field of environmental engineering. In my PhD work I have incorporated electronic structure calculations to support the experimental data. I also created a course called Applied Quantum Chemistry, which taught students how to implement electronic structure calculations for applications in their fields like basic chemistry, medicine, materials, environment, and even astronomy. I am excited to teach a new version of the course in Summer 2027 (pending administrative approval, fingers crossed).</p>
    <p>Looking to the future, my short term goal is to find a research job in industry with emphasis on automated chemistry development. In the past year I started using AI tools to write code for computational chemistry jobs, automating data analysis in Excel, and even supporting my brother’s AI assisted game development venture (he was unemployed and needed something to do). This is all very exciting and helpful, but my views have changed significantly after seeing the math news with the Navier–Stokes solution and recently the Riemann Hypothesis solution. It seems obvious that AI is going to be incredibly useful in other fields as well. Many of the questions and problems we are working on in my field would greatly benefit from high throughput automated chemical data. For instance, PFOA (used to produce Teflon) was identified in the late 90s as a toxic contaminant but was not regulated by the EPA until 2024. Meanwhile the manufacturers and users of PFOA simply switched to other chemically similar compounds with no toxicity data available. The same pattern appears repeatedly; BPA was replaced in the late 2000s with BPS and BPF that ended up having similar toxicity issues. The pace of research is nowhere near fast enough to screen every new chemical for potential toxicity. Most effort has been focused on getting legislators to make new laws to limit categories of chemicals because safety testing is too difficult and slow. But what if safety testing wasn’t costly and slow? Could we just test every single chemical? A few years ago this didn’t seem like a possibility, but now this vision seems well within reach and I’d like to work on it.</p>
    <p>My long term goal is probably to rejoin academia and search for a research and teaching role after I’ve learned plenty of new stuff while working in industry. I’ll be happy for as long as I get to learn new things and work on meaningful goals, so I’m excited to see where life takes me with that in mind.</p>
  </div>
</section>

<section class="contact-card">
  <div><p class="eyebrow">Let’s connect</p><h2>You can reach me here...</h2></div>
  <div class="links">
    {% if site.email != '' %}<a href="mailto:{{ site.email }}">Email ↗</a>{% endif %}
    {% if site.linkedin_url != '' %}<a href="{{ site.linkedin_url }}">LinkedIn ↗</a>{% endif %}
  </div>
</section>
