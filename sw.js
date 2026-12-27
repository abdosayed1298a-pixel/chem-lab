/* معمل العلوم — offline cache (v1.2) */
const VERSION = 'm3mal-v1.2.0';
const ASSETS = [
 "balance.png",
 "balloon.png",
 "balloon_car.png",
 "battery.png",
 "beaker.png",
 "bench.css",
 "bench.js",
 "burette.png",
 "burner.png",
 "candle.png",
 "compass.png",
 "conical.png",
 "curriculum.js",
 "cyl.png",
 "dish.png",
 "dropper.png",
 "electrolysis.png",
 "electroscope.png",
 "fan.png",
 "flask_distill.png",
 "fonts/f0.woff2",
 "fonts/f1.woff2",
 "fonts/f2.woff2",
 "fonts/f3.woff2",
 "fonts/f4.woff2",
 "fonts/f5.woff2",
 "fonts/f6.woff2",
 "fonts/f7.woff2",
 "fonts/f8.woff2",
 "fonts/f9.woff2",
 "fonts/mono.ttf",
 "fonts/monob.ttf",
 "funnel.png",
 "gauze.png",
 "glassrod.png",
 "goggles.png",
 "icon-1024.png",
 "icon-180.png",
 "icon-192.png",
 "icon-512-maskable.png",
 "icon-512.png",
 "index.html",
 "jar_beige.png",
 "jar_black.png",
 "jar_blue.png",
 "jar_brown.png",
 "jar_brownliq.png",
 "jar_clear.png",
 "jar_cream.png",
 "jar_gas.png",
 "jar_gaspale.png",
 "jar_green.png",
 "jar_greenpale.png",
 "jar_grey.png",
 "jar_off.png",
 "jar_orange.png",
 "jar_rust.png",
 "jar_silver.png",
 "jar_violet.png",
 "jar_white.png",
 "jar_yellow.png",
 "jar_yellowpale.png",
 "lamp.png",
 "litmus_blue.png",
 "litmus_red.png",
 "magnet.png",
 "magnifier.png",
 "manifest.webmanifest",
 "meter.png",
 "microscope.png",
 "mirror.png",
 "motor.png",
 "oven.png",
 "pipette.png",
 "plate-astro-asteroids.png",
 "plate-astro-comets.png",
 "plate-astro-eclipse-lunar.png",
 "plate-astro-eclipse-solar.png",
 "plate-astro-galaxies.png",
 "plate-astro-moons.png",
 "plate-astro-planets.png",
 "plate-astro-solar.png",
 "plate-astro-stars.png",
 "plate-bio-circulatory.png",
 "plate-bio-digestive.png",
 "plate-bio-nervous.png",
 "plate-bio-plant.png",
 "plate-bio-respiratory.png",
 "plate-bio-urinary.png",
 "plate-phys-devices.png",
 "plate-phys-laws.png",
 "plate-phys-units.png",
 "pot.png",
 "rack.png",
 "rheostat.png",
 "round.png",
 "rubberband.png",
 "ruler.png",
 "seeds.png",
 "sepfun.png",
 "slide.png",
 "springscale.png",
 "stand_clamp.png",
 "stand_ring.png",
 "stopper.png",
 "stopwatch.png",
 "sw_switch.png",
 "syringe.png",
 "thermometer.png",
 "tongs.png",
 "tripod.png",
 "tube.png",
 "umagnet.png",
 "universal.png",
 "washbottle.png",
 "wires.png"
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(ASSETS).then(function () { return self.skipWaiting(); });
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
                             .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
