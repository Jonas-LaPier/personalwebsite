---
layout: cv-post
title: "Analytical Functions for 200 West Pump-and-Treat SCADA Sensor Data"
link_label: Read at OSTI
related:
  - wm-2021-hanford-sensor-talk
  - pnnl-intern
files:
  - label: Report
    path: /assets/files/cv/lapier-2020-pnnl-30194-pump-and-treat-analytics.pdf
---
Historical waste disposal in the 200 West Area of the U.S. Department of Energy's Hanford Site left groundwater contaminated with carbon tetrachloride, nitrate, uranium, technetium-99 and other contaminants. A pump-and-treat system of extraction and injection wells and an aboveground treatment plant is part of the cleanup.

This PNNL report describes analytical functions built for **HYPATIA**, a web application in the SOCRATES suite that gives access to chemistry and treatment-facility sensor data for the 200 West system.

## What was built

- Algorithms for summing, differencing, smoothing, outlier detection, change-point detection, mass flow rates and well injectivity.
- Candidate methods were tested, and the best performers were implemented in an AWS Lambda back end, with functions written in R, Python and JavaScript, that the HYPATIA front end can call.
- Development, testing and review followed an NQA-1 quality program.

The goal is to give site decision-makers better information about how the pump-and-treat system is performing and how it could be optimized.
