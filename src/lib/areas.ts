/**
 * Service-area pages (/[locale]/areas/[city]) — Organic Ranking Plan §5.1.
 *
 * Each city carries its own copy: roads, landmarks and neighbourhoods that are
 * specific to it. Ten pages with only the city name swapped would read as
 * doorway pages, so the template supplies structure and the copy lives here.
 *
 * DRAFT COPY: written from public knowledge of the area. Have someone who
 * knows the shop's customers check every claim before relying on it.
 */

export type AreaLocale = 'en' | 'es';

export interface AreaFaq {
  question: string;
  answer: string;
}

export interface AreaCopy {
  /** Short paragraph under the H1. */
  intro: string;
  /** Why drivers from this city end up needing a body shop. */
  roads: string;
  /** Neighbourhoods and landmarks: what makes the page about this place. */
  local: string;
  /** How customers from here reach the shop, and towing from here. */
  gettingHere: string;
  faqs: AreaFaq[];
}

export interface Area {
  slug: string;
  name: string;
  county: 'Montgomery County' | "Prince George's County";
  zipCodes: string[];
  /** Neighbouring area slugs, shown first in "Other areas we serve". */
  nearby: string[];
  copy: Record<AreaLocale, AreaCopy>;
}

export const AREAS: Area[] = [
  {
    slug: 'silver-spring',
    name: 'Silver Spring',
    county: 'Montgomery County',
    zipCodes: ['20901', '20902', '20903', '20904', '20905', '20906', '20910'],
    nearby: ['takoma-park', 'wheaton-glenmont', 'adelphi', 'chevy-chase'],
    copy: {
      en: {
        intro:
          'Prestige Auto Body is a Silver Spring shop. We are at 928 Philadelphia Avenue in the 20910 ZIP code, a few blocks from downtown, so for most Silver Spring drivers the trip to us is a short one across town rather than a drive up the Pike.',
        roads:
          'Silver Spring traffic funnels onto a handful of busy roads: Colesville Road (US-29), Georgia Avenue (MD-97), University Boulevard and the Capital Beltway interchanges at Georgia and Colesville. Stop-and-go traffic on those corridors produces a steady run of rear-end collisions, bumper damage and side swipes, and the tight garages and street parking downtown add door dings and scraped corners.',
        local:
          'We repair cars from every part of the community: downtown and Fenton Village around the shop, Woodside and Forest Glen, Four Corners, White Oak, Colesville and the neighbourhoods along Sligo Creek Parkway. Because we are local, you can drop your car off and be back at the Silver Spring Transit Center or your office in minutes.',
        gettingHere:
          'From most of Silver Spring the easiest way in is Georgia Avenue or Colesville Road to Fenton Street, then over to Philadelphia Avenue (MD-410). If the car is not drivable, our 24/7 towing brings it straight to the shop, and we can help arrange a rental while it is being repaired.',
        faqs: [
          {
            question: 'Where is your Silver Spring body shop?',
            answer:
              'We are at 928 Philadelphia Avenue, Silver Spring, MD 20910, near downtown Silver Spring and the Takoma Park line. Call (301) 578-8779 before you come in and we will have someone ready to look at the damage.',
          },
          {
            question: 'Can you tow my car from anywhere in Silver Spring?',
            answer:
              'Yes. Our towing runs 24/7 throughout Silver Spring, including the Beltway and the major roads like Colesville Road and Georgia Avenue, and the car comes directly to our shop.',
          },
        ],
      },
      es: {
        intro:
          'Prestige Auto Body es un taller de Silver Spring. Estamos en el 928 de Philadelphia Avenue, código postal 20910, a pocas cuadras del centro, así que para la mayoría de los conductores de Silver Spring llegar hasta nosotros es un viaje corto dentro de la misma ciudad.',
        roads:
          'El tráfico de Silver Spring se concentra en unas pocas vías muy transitadas: Colesville Road (US-29), Georgia Avenue (MD-97), University Boulevard y las salidas del Capital Beltway en Georgia y Colesville. El tráfico de para y arranca en esos corredores provoca muchos choques por detrás, daños en defensas y raspones laterales, y los estacionamientos estrechos del centro suman golpes en puertas y esquinas rayadas.',
        local:
          'Reparamos autos de toda la comunidad: el centro y Fenton Village, donde está el taller, Woodside y Forest Glen, Four Corners, White Oak, Colesville y los vecindarios a lo largo de Sligo Creek Parkway. Como estamos cerca, puede dejar su auto y volver al Silver Spring Transit Center o a su trabajo en pocos minutos.',
        gettingHere:
          'Desde casi cualquier punto de Silver Spring, lo más fácil es tomar Georgia Avenue o Colesville Road hasta Fenton Street y de ahí a Philadelphia Avenue (MD-410). Si el auto no se puede manejar, nuestro servicio de grúa 24/7 lo trae directo al taller, y le ayudamos a conseguir un auto de alquiler mientras se repara.',
        faqs: [
          {
            question: '¿Dónde está su taller en Silver Spring?',
            answer:
              'Estamos en el 928 de Philadelphia Avenue, Silver Spring, MD 20910, cerca del centro de Silver Spring y del límite con Takoma Park. Llame al (301) 578-8779 antes de venir y tendremos a alguien listo para revisar el daño.',
          },
          {
            question:
              '¿Pueden remolcar mi auto desde cualquier parte de Silver Spring?',
            answer:
              'Sí. Nuestro servicio de grúa funciona 24/7 en todo Silver Spring, incluidos el Beltway y vías principales como Colesville Road y Georgia Avenue, y el auto llega directo a nuestro taller.',
          },
        ],
      },
    },
  },
  {
    slug: 'takoma-park',
    name: 'Takoma Park',
    county: 'Montgomery County',
    zipCodes: ['20912'],
    nearby: ['silver-spring', 'adelphi', 'chevy-chase', 'wheaton-glenmont'],
    copy: {
      en: {
        intro:
          'Takoma Park is our next-door neighbour. Philadelphia Avenue (MD-410), the road our shop is on, runs straight into Takoma Park, so for many residents we are the closest full-service collision repair shop there is.',
        roads:
          'Takoma Park streets are narrow, residential and full of speed humps, and most of the damage we see from here is low-speed: parking scrapes, mirror strikes, backing accidents in driveways and rear-end bumps on New Hampshire Avenue (MD-650), Carroll Avenue and Ethan Allen Avenue. Small damage still deserves a proper repair, because a cracked bumper cover can hide broken brackets and parking sensors behind it.',
        local:
          'We work on cars from Old Town Takoma, the neighbourhoods around Takoma Park Middle School and Sligo Creek, Long Branch, and the Takoma Junction area, as well as from the D.C. side of Takoma near the Metro station. Many of our Takoma Park customers simply walk home after dropping the car off.',
        gettingHere:
          'Head west on Philadelphia Avenue toward Silver Spring and you will reach the shop at number 928. If your car cannot be driven, call our 24/7 towing line and we will bring it in, then help with your insurance claim and a rental car.',
        faqs: [
          {
            question: 'How close are you to Takoma Park?',
            answer:
              'Very close. Our shop is at 928 Philadelphia Avenue in Silver Spring, on the same road (MD-410) that runs through Takoma Park, just west of the city line.',
          },
          {
            question: 'Do you repair small dents and bumper scrapes?',
            answer:
              'Yes. Minor damage is a large share of our work. We repair or replace bumper covers, fix dents and match the paint so the repair does not show, and we check for hidden damage behind the cover.',
          },
        ],
      },
      es: {
        intro:
          'Takoma Park es nuestro vecino. Philadelphia Avenue (MD-410), la calle donde está el taller, llega directo a Takoma Park, así que para muchos residentes somos el taller de colisiones completo más cercano.',
        roads:
          'Las calles de Takoma Park son estrechas, residenciales y llenas de reductores de velocidad, y casi todo el daño que vemos de aquí es a baja velocidad: raspones al estacionar, espejos golpeados, choques al dar reversa en la entrada de la casa y golpes por detrás en New Hampshire Avenue (MD-650), Carroll Avenue y Ethan Allen Avenue. Un daño pequeño también necesita una buena reparación, porque una defensa rajada puede esconder soportes y sensores de estacionamiento rotos.',
        local:
          'Atendemos autos de Old Town Takoma, de los vecindarios cerca de Takoma Park Middle School y Sligo Creek, de Long Branch y de la zona de Takoma Junction, además del lado de Takoma que pertenece a D.C., cerca de la estación del Metro. Muchos de nuestros clientes de Takoma Park regresan caminando a casa después de dejar el auto.',
        gettingHere:
          'Tome Philadelphia Avenue hacia el oeste, en dirección a Silver Spring, y llegará al taller en el número 928. Si su auto no se puede manejar, llame a nuestra línea de grúa 24/7 y lo traemos, y luego le ayudamos con el reclamo al seguro y con un auto de alquiler.',
        faqs: [
          {
            question: '¿Qué tan cerca están de Takoma Park?',
            answer:
              'Muy cerca. Nuestro taller está en el 928 de Philadelphia Avenue en Silver Spring, sobre la misma vía (MD-410) que atraviesa Takoma Park, justo al oeste del límite de la ciudad.',
          },
          {
            question: '¿Reparan abolladuras pequeñas y raspones en la defensa?',
            answer:
              'Sí. Los daños menores son una gran parte de nuestro trabajo. Reparamos o reemplazamos defensas, arreglamos abolladuras e igualamos la pintura para que la reparación no se note, y revisamos si hay daño oculto detrás de la defensa.',
          },
        ],
      },
    },
  },
  {
    slug: 'chevy-chase',
    name: 'Chevy Chase',
    county: 'Montgomery County',
    zipCodes: ['20815'],
    nearby: ['bethesda', 'south-kensington', 'silver-spring', 'takoma-park'],
    copy: {
      en: {
        intro:
          'Chevy Chase drivers come to Prestige Auto Body for collision repair that treats a late-model car the way the manufacturer intended. Our I-CAR Gold Class technicians repair luxury and European vehicles every week, with factory-correct procedures and color-matched paint.',
        roads:
          'Connecticut Avenue (MD-185) carries heavy commuter traffic between the Beltway and Chevy Chase Circle at the D.C. line, and Wisconsin Avenue (MD-355) around Friendship Heights is crowded with buses, turning cars and pedestrians. Rear-end collisions at the lights, curb damage to wheels and parking-garage scrapes are the repairs we see most from Chevy Chase.',
        local:
          "We serve the whole area: the Town of Chevy Chase, Chevy Chase Village, Martin's Additions, Section 3 and Section 5, Rollingwood and the neighbourhoods around Jones Bridge Road and East-West Highway. Many newer cars here carry driver-assistance cameras and radar in the bumpers and windshield, and we make sure those systems are scanned and recalibrated after a repair.",
        gettingHere:
          'From Chevy Chase, East-West Highway (MD-410) runs east through Silver Spring and becomes Philadelphia Avenue, where the shop is. If the car cannot be driven, our 24/7 towing will collect it, and we will coordinate the claim and a rental directly with your insurer.',
        faqs: [
          {
            question:
              'Do you repair luxury and European cars from Chevy Chase?',
            answer:
              "Yes. Our I-CAR Gold Class technicians follow the manufacturer's repair procedures for luxury and European vehicles, and we match factory paint so the repair is invisible.",
          },
          {
            question: "Will my car's safety sensors work after the repair?",
            answer:
              'We scan the vehicle before and after the repair and recalibrate driver-assistance systems such as cameras and radar when the repair calls for it, so lane-keeping, braking and parking aids work as designed.',
          },
        ],
      },
      es: {
        intro:
          'Los conductores de Chevy Chase vienen a Prestige Auto Body por una reparación de colisiones que trata un auto moderno como lo indica el fabricante. Nuestros técnicos con certificación I-CAR Gold Class reparan vehículos de lujo y europeos cada semana, con procedimientos de fábrica y pintura igualada al color original.',
        roads:
          'Connecticut Avenue (MD-185) lleva mucho tráfico de trabajadores entre el Beltway y Chevy Chase Circle, en el límite con D.C., y Wisconsin Avenue (MD-355) cerca de Friendship Heights está llena de autobuses, autos girando y peatones. Los choques por detrás en los semáforos, los rines dañados contra la acera y los raspones en estacionamientos son las reparaciones que más vemos de Chevy Chase.',
        local:
          "Atendemos toda la zona: Town of Chevy Chase, Chevy Chase Village, Martin's Additions, Section 3 y Section 5, Rollingwood y los vecindarios cerca de Jones Bridge Road y East-West Highway. Muchos autos nuevos de aquí tienen cámaras y radares de asistencia al conductor en las defensas y el parabrisas, y nos aseguramos de escanear y recalibrar esos sistemas después de la reparación.",
        gettingHere:
          'Desde Chevy Chase, East-West Highway (MD-410) va hacia el este por Silver Spring y se convierte en Philadelphia Avenue, donde está el taller. Si el auto no se puede manejar, nuestra grúa 24/7 lo recoge, y coordinamos el reclamo y el auto de alquiler directamente con su aseguradora.',
        faqs: [
          {
            question: '¿Reparan autos de lujo y europeos de Chevy Chase?',
            answer:
              'Sí. Nuestros técnicos I-CAR Gold Class siguen los procedimientos de reparación del fabricante para vehículos de lujo y europeos, e igualamos la pintura de fábrica para que la reparación no se note.',
          },
          {
            question:
              '¿Los sensores de seguridad de mi auto funcionarán después de la reparación?',
            answer:
              'Escaneamos el vehículo antes y después de la reparación y recalibramos los sistemas de asistencia, como cámaras y radares, cuando la reparación lo requiere, para que el aviso de carril, el frenado y la ayuda para estacionar funcionen como deben.',
          },
        ],
      },
    },
  },
  {
    slug: 'bethesda',
    name: 'Bethesda',
    county: 'Montgomery County',
    zipCodes: ['20814', '20816', '20817'],
    nearby: ['chevy-chase', 'north-bethesda', 'south-kensington', 'rockville'],
    copy: {
      en: {
        intro:
          'Bethesda drivers choose Prestige Auto Body for collision repair done to manufacturer standards, with the insurance paperwork handled for them. We are a straight run east along East-West Highway, and our towing covers Bethesda around the clock.',
        roads:
          'Wisconsin Avenue (MD-355) and Old Georgetown Road (MD-187) are some of the busiest roads in the county, and the stretch past NIH and Walter Reed National Military Medical Center is congested at rush hour. Add the Beltway and the I-270 spur, plus the tight parking garages around Bethesda Row and Woodmont Avenue, and the result is a mix of highway collisions and low-speed garage damage.',
        local:
          'We repair cars from downtown Bethesda and Woodmont Triangle, Edgemoor, Battery Park, Wyngate, Bradley Hills, Burning Tree, Westmoreland Hills and the neighbourhoods along River Road. Plenty of Bethesda commuters drop their car with us and take the Red Line or a rental back to work.',
        gettingHere:
          'From Bethesda, take East-West Highway (MD-410) east through Chevy Chase and Silver Spring; it becomes Philadelphia Avenue and the shop is at number 928. If the car is not safe to drive, call for 24/7 towing and we will bring it in and start on the estimate.',
        faqs: [
          {
            question: 'Is it worth driving from Bethesda to your shop?',
            answer:
              'Most Bethesda customers reach us with one road, East-West Highway, and we handle the insurance claim, rental car and towing for you, so the trip usually happens once at drop-off and once at pick-up.',
          },
          {
            question:
              'Can I choose your shop instead of the one my insurer suggests?',
            answer:
              'Yes. In Maryland you have the right to choose the repair shop. We work with all major insurers and will coordinate the estimate and supplements directly with your adjuster.',
          },
        ],
      },
      es: {
        intro:
          'Los conductores de Bethesda eligen Prestige Auto Body para una reparación de colisiones hecha según los estándares del fabricante, con el papeleo del seguro resuelto por nosotros. Estamos en línea recta hacia el este por East-West Highway, y nuestra grúa cubre Bethesda a toda hora.',
        roads:
          'Wisconsin Avenue (MD-355) y Old Georgetown Road (MD-187) están entre las vías más transitadas del condado, y el tramo junto a NIH y el Walter Reed National Military Medical Center se congestiona en hora pico. Súmele el Beltway, el ramal de la I-270 y los estacionamientos estrechos de Bethesda Row y Woodmont Avenue, y el resultado es una mezcla de choques en autopista y daños a baja velocidad en estacionamientos.',
        local:
          'Reparamos autos del centro de Bethesda y Woodmont Triangle, Edgemoor, Battery Park, Wyngate, Bradley Hills, Burning Tree, Westmoreland Hills y los vecindarios a lo largo de River Road. Muchos trabajadores de Bethesda dejan su auto con nosotros y regresan al trabajo en la Línea Roja o en un auto de alquiler.',
        gettingHere:
          'Desde Bethesda, tome East-West Highway (MD-410) hacia el este, pasando por Chevy Chase y Silver Spring; se convierte en Philadelphia Avenue y el taller está en el número 928. Si no es seguro manejar el auto, llame a nuestra grúa 24/7 y lo traemos para empezar el estimado.',
        faqs: [
          {
            question: '¿Vale la pena manejar desde Bethesda hasta su taller?',
            answer:
              'La mayoría de los clientes de Bethesda llegan por una sola vía, East-West Highway, y nosotros nos encargamos del reclamo al seguro, el auto de alquiler y la grúa, así que normalmente solo viene una vez a dejarlo y otra a recogerlo.',
          },
          {
            question:
              '¿Puedo elegir su taller en lugar del que sugiere mi aseguradora?',
            answer:
              'Sí. En Maryland usted tiene derecho a elegir el taller de reparación. Trabajamos con todas las aseguradoras principales y coordinamos el estimado y los suplementos directamente con su ajustador.',
          },
        ],
      },
    },
  },
  {
    slug: 'north-bethesda',
    name: 'North Bethesda',
    county: 'Montgomery County',
    zipCodes: ['20852'],
    nearby: ['rockville', 'bethesda', 'north-kensington', 'south-kensington'],
    copy: {
      en: {
        intro:
          'North Bethesda has grown into one of the busiest parts of Montgomery County, and more traffic means more collisions. Prestige Auto Body repairs North Bethesda cars to factory standards, handles the insurance claim and keeps you moving with a rental while the work is done.',
        roads:
          "Rockville Pike (MD-355) is the spine of North Bethesda, with constant turning traffic into Pike & Rose, the shopping centers and the new residential towers. Montrose Parkway, Old Georgetown Road and the I-270 and Beltway interchanges add high-speed merges. We see a lot of rear-end and turning collisions from the Pike, and garage damage from the area's many parking structures.",
        local:
          'Our North Bethesda customers come from Pike & Rose and the North Bethesda Metro area, Grosvenor and the streets around the Music Center at Strathmore, Luxmanor, Garrett Park Estates, Windermere and the neighbourhoods off Tuckerman Lane.',
        gettingHere:
          'From North Bethesda, the Beltway east to Georgia Avenue or Colesville Road and then south into downtown Silver Spring is usually the quickest route. If the car cannot be driven, our 24/7 towing brings it to us, and we can set up a rental so you are not left without a car.',
        faqs: [
          {
            question:
              'Do you provide a rental car for North Bethesda customers?',
            answer:
              'Yes. We help arrange a rental car, usually through your insurance coverage, so you can keep commuting while your car is in the shop.',
          },
          {
            question: 'Do you repair damage from parking garages?',
            answer:
              'Yes. Pillar scrapes, door dings and bumper corners from parking structures are common repairs for us, and we match the paint so the repaired panel blends with the rest of the car.',
          },
        ],
      },
      es: {
        intro:
          'North Bethesda se ha convertido en una de las zonas más activas del condado de Montgomery, y más tráfico significa más choques. Prestige Auto Body repara autos de North Bethesda con estándares de fábrica, se encarga del reclamo al seguro y le mantiene en movimiento con un auto de alquiler mientras termina el trabajo.',
        roads:
          'Rockville Pike (MD-355) es la columna de North Bethesda, con tráfico constante girando hacia Pike & Rose, los centros comerciales y las nuevas torres de apartamentos. Montrose Parkway, Old Georgetown Road y las salidas de la I-270 y el Beltway suman incorporaciones a alta velocidad. Vemos muchos choques por detrás y al girar en el Pike, y daños de los numerosos estacionamientos de la zona.',
        local:
          'Nuestros clientes de North Bethesda vienen de Pike & Rose y la zona del Metro de North Bethesda, Grosvenor y las calles cerca del Music Center at Strathmore, Luxmanor, Garrett Park Estates, Windermere y los vecindarios junto a Tuckerman Lane.',
        gettingHere:
          'Desde North Bethesda, normalmente lo más rápido es el Beltway hacia el este hasta Georgia Avenue o Colesville Road y luego hacia el sur hasta el centro de Silver Spring. Si el auto no se puede manejar, nuestra grúa 24/7 lo trae, y podemos conseguirle un auto de alquiler para que no se quede sin transporte.',
        faqs: [
          {
            question: '¿Ofrecen auto de alquiler a clientes de North Bethesda?',
            answer:
              'Sí. Le ayudamos a conseguir un auto de alquiler, normalmente a través de la cobertura de su seguro, para que pueda seguir yendo al trabajo mientras su auto está en el taller.',
          },
          {
            question: '¿Reparan daños de estacionamientos?',
            answer:
              'Sí. Los raspones contra columnas, los golpes en puertas y las esquinas de defensas son reparaciones comunes para nosotros, e igualamos la pintura para que el panel reparado combine con el resto del auto.',
          },
        ],
      },
    },
  },
  {
    slug: 'rockville',
    name: 'Rockville',
    county: 'Montgomery County',
    zipCodes: ['20850', '20851', '20852', '20853'],
    nearby: [
      'north-bethesda',
      'wheaton-glenmont',
      'north-kensington',
      'bethesda',
    ],
    copy: {
      en: {
        intro:
          'Rockville is the county seat and one of the largest cities in Maryland, and its drivers have plenty of choice in body shops. They come to Prestige Auto Body for I-CAR Gold Class repairs, a lifetime warranty on our workmanship and help with every step of the insurance claim.',
        roads:
          'I-270 carries some of the heaviest commuter traffic in the region through Rockville, and Rockville Pike (MD-355), Veirs Mill Road (MD-586), and their intersections with Twinbrook Parkway and First Street are frequent crash sites. Highway collisions on 270 often mean structural and frame damage, which needs measuring equipment and factory procedures to repair correctly.',
        local:
          "We repair cars from Rockville Town Square and the area around Montgomery College's Rockville campus, Twinbrook, Aspen Hill, King Farm, Fallsgrove, West End and Hungerford. Rockville drivers often have us tow the car straight from the scene and only visit the shop at pick-up.",
        gettingHere:
          'Veirs Mill Road runs from Rockville to Wheaton, where Georgia Avenue takes you south into Silver Spring and to our shop on Philadelphia Avenue. For accidents on I-270 or the Pike, our 24/7 towing will collect the car and bring it to us.',
        faqs: [
          {
            question: 'Do you repair frame damage from highway accidents?',
            answer:
              "Yes. We measure the structure against the manufacturer's specifications and straighten or replace damaged parts so the car is safe and aligned, then document the repair for your insurer.",
          },
          {
            question: 'Is your work guaranteed?',
            answer:
              'Every repair comes with our lifetime warranty on workmanship for as long as you own the vehicle.',
          },
        ],
      },
      es: {
        intro:
          'Rockville es la sede del condado y una de las ciudades más grandes de Maryland, y sus conductores tienen muchas opciones de taller. Vienen a Prestige Auto Body por reparaciones I-CAR Gold Class, una garantía de por vida en nuestra mano de obra y ayuda en cada paso del reclamo al seguro.',
        roads:
          'La I-270 lleva uno de los tráficos de trabajadores más pesados de la región a través de Rockville, y Rockville Pike (MD-355), Veirs Mill Road (MD-586) y sus cruces con Twinbrook Parkway y First Street son lugares frecuentes de choques. Los accidentes en la 270 suelen causar daño estructural y de chasis, que requiere equipo de medición y procedimientos de fábrica para repararse bien.',
        local:
          'Reparamos autos de Rockville Town Square y la zona del campus de Montgomery College en Rockville, Twinbrook, Aspen Hill, King Farm, Fallsgrove, West End y Hungerford. Muchos conductores de Rockville piden que remolquemos el auto directo desde el lugar del accidente y solo vienen al taller a recogerlo.',
        gettingHere:
          'Veirs Mill Road va de Rockville a Wheaton, donde Georgia Avenue lo lleva hacia el sur hasta Silver Spring y nuestro taller en Philadelphia Avenue. Para accidentes en la I-270 o en el Pike, nuestra grúa 24/7 recoge el auto y lo trae al taller.',
        faqs: [
          {
            question: '¿Reparan daños de chasis por accidentes en autopista?',
            answer:
              'Sí. Medimos la estructura según las especificaciones del fabricante y enderezamos o reemplazamos las piezas dañadas para que el auto quede seguro y alineado, y documentamos la reparación para su aseguradora.',
          },
          {
            question: '¿Su trabajo tiene garantía?',
            answer:
              'Cada reparación incluye nuestra garantía de por vida en la mano de obra mientras usted sea dueño del vehículo.',
          },
        ],
      },
    },
  },
  {
    slug: 'wheaton-glenmont',
    name: 'Wheaton-Glenmont',
    county: 'Montgomery County',
    zipCodes: ['20902', '20906'],
    nearby: ['silver-spring', 'north-kensington', 'rockville', 'takoma-park'],
    copy: {
      en: {
        intro:
          'Wheaton and Glenmont sit just up Georgia Avenue from our shop, and many of our longtime customers live here. Prestige Auto Body repairs everything from parking-lot dents to major collisions, and we handle the insurance claim from start to finish.',
        roads:
          'Georgia Avenue (MD-97), University Boulevard (MD-193), Veirs Mill Road and Randolph Road all meet in and around Wheaton, and the intersections near the Westfield Wheaton mall and the Wheaton and Glenmont Metro stations see heavy turning traffic and frequent fender benders. Busy shopping-center lots add dents, scrapes and hit-and-run damage.',
        local:
          "We serve downtown Wheaton, Glenmont, Kemp Mill, Connecticut Avenue Estates, Layhill and the neighbourhoods around Wheaton Regional Park and Brookside Gardens. Wheaton's many family-run businesses are our neighbours along the Georgia Avenue corridor.",
        gettingHere:
          'Georgia Avenue south from Wheaton brings you into downtown Silver Spring; turn toward Fenton Street and Philadelphia Avenue to reach the shop. If the car cannot be driven, call our 24/7 towing line and we will bring it in.',
        faqs: [
          {
            question: 'Do you give free estimates for Wheaton drivers?',
            answer:
              'Yes. Estimates are free. Bring the car to our shop on Philadelphia Avenue, or start online with a few photos of the damage through our Get a Quote page.',
          },
          {
            question: 'Someone hit my parked car and drove off. Can you help?',
            answer:
              'Yes. We document the damage for your claim, explain how uninsured-motorist or collision coverage may apply, and repair the car once the claim is approved.',
          },
        ],
      },
      es: {
        intro:
          'Wheaton y Glenmont están subiendo por Georgia Avenue desde nuestro taller, y muchos de nuestros clientes de años viven aquí. Prestige Auto Body repara de todo, desde abolladuras de estacionamiento hasta choques graves, y nos encargamos del reclamo al seguro de principio a fin.',
        roads:
          'Georgia Avenue (MD-97), University Boulevard (MD-193), Veirs Mill Road y Randolph Road se cruzan en Wheaton y sus alrededores, y las intersecciones cerca del centro comercial Westfield Wheaton y de las estaciones de Metro de Wheaton y Glenmont tienen mucho tráfico girando y choques leves frecuentes. Los estacionamientos llenos de los centros comerciales suman abolladuras, raspones y daños de conductores que se dan a la fuga.',
        local:
          'Atendemos el centro de Wheaton, Glenmont, Kemp Mill, Connecticut Avenue Estates, Layhill y los vecindarios cerca de Wheaton Regional Park y Brookside Gardens. Los muchos negocios familiares de Wheaton son nuestros vecinos a lo largo de Georgia Avenue.',
        gettingHere:
          'Tomando Georgia Avenue hacia el sur desde Wheaton llega al centro de Silver Spring; gire hacia Fenton Street y Philadelphia Avenue para llegar al taller. Si el auto no se puede manejar, llame a nuestra grúa 24/7 y lo traemos.',
        faqs: [
          {
            question: '¿Dan estimados gratis a conductores de Wheaton?',
            answer:
              'Sí. Los estimados son gratis. Traiga el auto a nuestro taller en Philadelphia Avenue, o empiece en línea con unas fotos del daño en nuestra página de cotización.',
          },
          {
            question:
              'Alguien chocó mi auto estacionado y se fue. ¿Me pueden ayudar?',
            answer:
              'Sí. Documentamos el daño para su reclamo, le explicamos cómo puede aplicar su cobertura de conductor sin seguro o de colisión, y reparamos el auto cuando se aprueba el reclamo.',
          },
        ],
      },
    },
  },
  {
    slug: 'north-kensington',
    name: 'North Kensington',
    county: 'Montgomery County',
    zipCodes: ['20895'],
    nearby: [
      'south-kensington',
      'wheaton-glenmont',
      'north-bethesda',
      'rockville',
    ],
    copy: {
      en: {
        intro:
          'North Kensington sits between the Town of Kensington and Wheaton, a few minutes up the road from our shop. Prestige Auto Body repairs North Kensington cars to factory standards and takes care of the insurance claim so you do not have to.',
        roads:
          'Connecticut Avenue (MD-185) runs the length of North Kensington and carries heavy traffic between the Beltway and Aspen Hill, while University Boulevard and Plyers Mill Road connect it to Wheaton. Merging and turning collisions along Connecticut, and deer strikes near Rock Creek Park and the wooded stream valleys, are common reasons North Kensington drivers call us.',
        local:
          'We work with customers from the neighbourhoods north of the Town of Kensington along Connecticut Avenue, around Kensington Parkway, Plyers Mill Road and the edges of Wheaton, as well as from the town itself and its Antique Row on Howard Avenue.',
        gettingHere:
          'From North Kensington, University Boulevard east to Georgia Avenue and then south into Silver Spring is the usual route to our shop on Philadelphia Avenue. After a deer strike or any accident that leaves the car unsafe to drive, our 24/7 towing will bring it in.',
        faqs: [
          {
            question: 'Do you repair deer collision damage?',
            answer:
              'Yes. Deer strikes often damage the bumper, grille, headlights, hood and the sensors behind them. We repair or replace each part and recalibrate driver-assistance systems where needed. Deer damage is usually covered under comprehensive insurance.',
          },
          {
            question: 'Do you serve the Town of Kensington too?',
            answer:
              'Yes. We repair cars from the Town of Kensington, North Kensington and South Kensington, and our towing covers the whole area 24/7.',
          },
        ],
      },
      es: {
        intro:
          'North Kensington está entre el pueblo de Kensington y Wheaton, a pocos minutos de nuestro taller. Prestige Auto Body repara autos de North Kensington con estándares de fábrica y se encarga del reclamo al seguro para que usted no tenga que hacerlo.',
        roads:
          'Connecticut Avenue (MD-185) atraviesa North Kensington y lleva mucho tráfico entre el Beltway y Aspen Hill, mientras University Boulevard y Plyers Mill Road la conectan con Wheaton. Los choques al incorporarse y al girar en Connecticut, y los choques con venados cerca de Rock Creek Park y los valles arbolados, son motivos comunes por los que nos llaman los conductores de North Kensington.',
        local:
          'Atendemos a clientes de los vecindarios al norte del pueblo de Kensington a lo largo de Connecticut Avenue, cerca de Kensington Parkway, Plyers Mill Road y los bordes de Wheaton, además del propio pueblo y su Antique Row en Howard Avenue.',
        gettingHere:
          'Desde North Kensington, la ruta habitual es University Boulevard hacia el este hasta Georgia Avenue y luego hacia el sur hasta Silver Spring y nuestro taller en Philadelphia Avenue. Después de chocar con un venado o de cualquier accidente que deje el auto inseguro para manejar, nuestra grúa 24/7 lo trae.',
        faqs: [
          {
            question: '¿Reparan daños por choque con venado?',
            answer:
              'Sí. Los choques con venados suelen dañar la defensa, la parrilla, los faros, el cofre y los sensores que hay detrás. Reparamos o reemplazamos cada pieza y recalibramos los sistemas de asistencia cuando hace falta. Este daño normalmente lo cubre el seguro de cobertura amplia (comprehensive).',
          },
          {
            question: '¿También atienden el pueblo de Kensington?',
            answer:
              'Sí. Reparamos autos del pueblo de Kensington, North Kensington y South Kensington, y nuestra grúa cubre toda la zona 24/7.',
          },
        ],
      },
    },
  },
  {
    slug: 'south-kensington',
    name: 'South Kensington',
    county: 'Montgomery County',
    zipCodes: ['20895'],
    nearby: ['north-kensington', 'chevy-chase', 'bethesda', 'silver-spring'],
    copy: {
      en: {
        intro:
          'South Kensington lies between the Town of Kensington and Chevy Chase, right along the Beltway. Prestige Auto Body is a short drive away, repairs cars to manufacturer standards and backs the work with a lifetime warranty.',
        roads:
          'The Capital Beltway crosses Connecticut Avenue (MD-185) here, and the interchange, with its short merges and constant lane changes, produces a steady stream of side-swipes and rear-end collisions. Knowles Avenue (MD-547) and Connecticut Avenue carry commuter traffic toward Bethesda and D.C. through the rest of the neighbourhood.',
        local:
          'We repair cars from the streets between Connecticut Avenue and Rock Creek, around Kensington Parkway and Saul Road, and from neighbouring Chevy Chase View and Kensington Heights. Drivers here can see the Washington D.C. Temple from the Beltway, one of the most recognisable landmarks on the route to our shop.',
        gettingHere:
          'The Beltway east from Connecticut Avenue to Georgia Avenue, then south into Silver Spring, brings you to our shop on Philadelphia Avenue. For a Beltway accident that leaves your car unsafe to drive, our 24/7 towing will take it straight to us.',
        faqs: [
          {
            question:
              'I was in an accident on the Beltway. What should I do first?',
            answer:
              'Get to safety, call the police if anyone is hurt or the cars cannot be moved, and photograph the damage and the scene. Then call us at (301) 578-8779: we can tow the car and start the insurance claim with you.',
          },
          {
            question: 'How long will my repair take?',
            answer:
              'It depends on the damage and on parts availability. We give you an estimated timeline with the estimate and keep you and your insurer updated throughout the repair.',
          },
        ],
      },
      es: {
        intro:
          'South Kensington está entre el pueblo de Kensington y Chevy Chase, junto al Beltway. Prestige Auto Body está a corta distancia, repara autos con estándares del fabricante y respalda el trabajo con una garantía de por vida.',
        roads:
          'El Capital Beltway cruza Connecticut Avenue (MD-185) aquí, y esa salida, con incorporaciones cortas y cambios de carril constantes, produce muchos raspones laterales y choques por detrás. Knowles Avenue (MD-547) y Connecticut Avenue llevan el tráfico de trabajadores hacia Bethesda y D.C. por el resto del vecindario.',
        local:
          'Reparamos autos de las calles entre Connecticut Avenue y Rock Creek, cerca de Kensington Parkway y Saul Road, y de los vecindarios cercanos de Chevy Chase View y Kensington Heights. Desde el Beltway se ve el Templo de Washington D.C., uno de los puntos de referencia más conocidos en el camino a nuestro taller.',
        gettingHere:
          'Tomando el Beltway hacia el este desde Connecticut Avenue hasta Georgia Avenue, y luego hacia el sur hasta Silver Spring, llega a nuestro taller en Philadelphia Avenue. Si un accidente en el Beltway deja su auto inseguro para manejar, nuestra grúa 24/7 lo lleva directo al taller.',
        faqs: [
          {
            question: 'Tuve un accidente en el Beltway. ¿Qué hago primero?',
            answer:
              'Póngase a salvo, llame a la policía si hay heridos o si los autos no se pueden mover, y tome fotos del daño y del lugar. Luego llámenos al (301) 578-8779: podemos remolcar el auto e iniciar el reclamo al seguro con usted.',
          },
          {
            question: '¿Cuánto tardará mi reparación?',
            answer:
              'Depende del daño y de la disponibilidad de piezas. Le damos un tiempo estimado junto con el estimado y le mantenemos informado a usted y a su aseguradora durante toda la reparación.',
          },
        ],
      },
    },
  },
  {
    slug: 'adelphi',
    name: 'Adelphi',
    county: "Prince George's County",
    zipCodes: ['20783'],
    nearby: ['takoma-park', 'silver-spring', 'wheaton-glenmont', 'chevy-chase'],
    copy: {
      en: {
        intro:
          "Adelphi is just across the county line in Prince George's County, a short drive east of our shop. Prestige Auto Body repairs Adelphi cars, works with every major insurer and handles the claim paperwork for you.",
        roads:
          'New Hampshire Avenue (MD-650) and University Boulevard (MD-193) meet near Langley Park, one of the busiest intersections in the area, with buses, heavy turning traffic and many pedestrians. Riggs Road, Adelphi Road and the Beltway interchange at New Hampshire add more. Intersection collisions and side impacts are the repairs we see most from Adelphi.',
        local:
          "We serve Adelphi and neighbouring Langley Park, the area around the University of Maryland's College Park campus, the Adelphi Laboratory Center on Powder Mill Road and the neighbourhoods along Riggs Road and Metzerott Road.",
        gettingHere:
          'From Adelphi, University Boulevard or New Hampshire Avenue west toward Takoma Park and Silver Spring will bring you to Philadelphia Avenue and our shop. If the car cannot be driven, our 24/7 towing covers Adelphi and Langley Park.',
        faqs: [
          {
            question: "Do you serve Prince George's County?",
            answer:
              'Yes. Although our shop is in Silver Spring, we repair cars from Adelphi, Langley Park, Hyattsville and College Park, and our towing covers them 24/7.',
          },
          {
            question: 'Will you deal with my insurance company for me?',
            answer:
              'Yes. We work with all major insurers, send them the estimate and photos, negotiate supplements when hidden damage turns up, and keep you updated until the car is ready.',
          },
        ],
      },
      es: {
        intro:
          "Adelphi está justo al otro lado del límite del condado, en Prince George's, a poca distancia al este de nuestro taller. Prestige Auto Body repara autos de Adelphi, trabaja con todas las aseguradoras principales y se encarga del papeleo del reclamo por usted.",
        roads:
          'New Hampshire Avenue (MD-650) y University Boulevard (MD-193) se cruzan cerca de Langley Park, una de las intersecciones más concurridas de la zona, con autobuses, mucho tráfico girando y muchos peatones. Riggs Road, Adelphi Road y la salida del Beltway en New Hampshire suman más. Los choques en intersecciones y los impactos laterales son las reparaciones que más vemos de Adelphi.',
        local:
          'Atendemos Adelphi y el vecino Langley Park, la zona del campus de la Universidad de Maryland en College Park, el Adelphi Laboratory Center en Powder Mill Road y los vecindarios a lo largo de Riggs Road y Metzerott Road.',
        gettingHere:
          'Desde Adelphi, tome University Boulevard o New Hampshire Avenue hacia el oeste, en dirección a Takoma Park y Silver Spring, para llegar a Philadelphia Avenue y a nuestro taller. Si el auto no se puede manejar, nuestra grúa 24/7 cubre Adelphi y Langley Park.',
        faqs: [
          {
            question: "¿Atienden el condado de Prince George's?",
            answer:
              'Sí. Aunque nuestro taller está en Silver Spring, reparamos autos de Adelphi, Langley Park, Hyattsville y College Park, y nuestra grúa los cubre 24/7.',
          },
          {
            question: '¿Ustedes tratan con mi aseguradora por mí?',
            answer:
              'Sí. Trabajamos con todas las aseguradoras principales, les enviamos el estimado y las fotos, negociamos suplementos cuando aparece daño oculto y le mantenemos informado hasta que el auto esté listo.',
          },
        ],
      },
    },
  },
];

export const AREA_SLUGS = AREAS.map((a) => a.slug);

export function getArea(slug: string): Area | undefined {
  return AREAS.find((a) => a.slug === slug);
}

/** The area's neighbours first, then every other area: all nine siblings. */
export function getOtherAreas(area: Area): Area[] {
  const others = AREAS.filter((a) => a.slug !== area.slug);
  const rank = (a: Area) => {
    const i = area.nearby.indexOf(a.slug);
    return i === -1 ? area.nearby.length : i;
  };
  return [...others].sort((a, b) => rank(a) - rank(b));
}
