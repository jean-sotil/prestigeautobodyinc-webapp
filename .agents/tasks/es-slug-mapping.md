# Proposed Spanish slugs for the 15 untranslated ES blog posts

Needs owner approval before the CMS change. The same slugs are used by the 301s in `next.config.ts` (`ES_UNTRANSLATED_SLUG_MAP`).
Spanish titles are the live `<title>` of `/es/blog/<english-slug>`.

| English slug                               | Spanish title                                                                     | Proposed Spanish slug                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| protect-car-paint-from-sun-damage          | Protege la Pintura de tu Auto del Sol                                             | proteger-pintura-auto-dano-solar                        |
| document-car-accident-insurance-claim      | Cómo Documentar un Accidente de Auto: Guía de 7 Pasos                             | como-documentar-accidente-auto-seguro                   |
| ev-collision-repair-specialist             | Reparación de Colisiones de VE: Por Qué Su Tesla Necesita un Taller Especializado | reparacion-colisiones-vehiculos-electricos-especialista |
| rental-car-coverage-during-repairs-guide   | Guía de Cobertura de Auto de Alquiler para Reparaciones                           | guia-cobertura-auto-alquiler-durante-reparaciones       |
| minor-collision-hidden-damage-inspection   | ¿Choque Leve? El Daño Oculto Requiere Inspección Profesional                      | choque-leve-dano-oculto-inspeccion-profesional          |
| hail-damage-repair-guide                   | Guía Experta de Reparación de Daños por Granizo                                   | guia-reparacion-danos-por-granizo                       |
| car-paint-repair-myths                     | 5 Mitos de Reparación de Pintura                                                  | mitos-reparacion-pintura-auto                           |
| adas-recalibration-windshield-replacement  | Recalibración ADAS Tras Reemplazo de Parabrisas                                   | recalibracion-adas-reemplazo-parabrisas                 |
| collision-vs-comprehensive-insurance-guide | Seguro de Colisión vs. Cobertura Amplia                                           | seguro-colision-vs-cobertura-amplia                     |
| how-to-read-auto-body-estimate             | Cómo Leer un Estimado de Carrocería                                               | como-leer-estimado-carroceria                           |
| aluminum-vs-steel-body-repair              | Reparación de Aluminio vs. Acero                                                  | reparacion-carroceria-aluminio-vs-acero                 |
| adas-recalibration-after-collision         | Recalibración de ADAS Después de Colisión                                         | recalibracion-adas-despues-de-colision                  |
| what-is-car-insurance-deductible           | Deducible del seguro de auto: Explicado                                           | que-es-deducible-seguro-auto                            |
| what-to-do-after-car-accident              | Después de un Accidente de Auto: Lista de Pasos para las 24 Horas                 | que-hacer-despues-de-accidente-auto                     |
| right-to-choose-auto-body-shop             | Su Derecho a Elegir Taller de Reparación                                          | derecho-a-elegir-taller-carroceria                      |

## Status: done (2026-12-02)

The ES slugs were translated in the CMS on 2026-12-02, together with 6 posts published on 2026-12-01 and 7 drafts that had the same problem. The `ENABLE_ES_BLOG_SLUG_REDIRECTS` flag was removed: the 301s in `next.config.ts` (`ES_UNTRANSLATED_SLUG_MAP`, now 21 published posts) are always on, and the sitemap never lists an ES URL whose slug equals the English one.

| English slug (published 2026-12-01)       | Spanish slug                                |
| ----------------------------------------- | ------------------------------------------- |
| dangers-diy-collision-repair-risks        | peligros-reparacion-colisiones-casera       |
| auto-painting-costs-vary-quality-vs-cheap | costos-pintura-automotriz-calidad-vs-barato |
| plastic-bumper-repair-vs-replacement      | reparar-o-reemplazar-defensa-plastico       |
| what-to-do-after-hitting-deer             | que-hacer-despues-de-chocar-con-ciervo      |
| autumn-car-body-care-guide                | guia-cuidado-carroceria-otono               |
| protect-new-car-paint-90-day-guide        | proteger-pintura-nueva-auto-90-dias         |

`/es/blog/right-to-choose-repair-shop` now points straight at `derecho-a-elegir-taller-carroceria` (one hop).

Root cause of the English ES slugs: the n8n blog generator prompt said "Same slug for both locales". Fixed in the workflow, which now rejects a Spanish slug equal to the English one before writing to the CMS.
