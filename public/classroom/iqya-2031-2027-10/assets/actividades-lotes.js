/* Las animaciones por pasos de la presentación «Destilación por lotes» de 2027-10: la escalera de flashes sucesivos hasta
   el límite de Rayleigh, la integral de Rayleigh por trapecios y los escalones de McCabe y Thiele de la columna que
   mantiene la composición del destilado. Son copia de libro/figuras/destilacion-por-lotes/actividades.js y de lo que usan
   de modelo.js y datos.js, del capítulo 31 del libro, sin los retos. No se editan aquí; cuando cambian en el libro se
   vuelven a copiar. Corren con el motor de /classroom/estilo-libro/actividades/. */
window.LOTES = {"constantes":{"P_BOGOTA":73.7,"M_E":46.069,"M_W":18.015,"RHO20":[0.99823,0.99636,0.99453,0.99275,0.99103,0.98938,0.9878,0.98627,0.98478,0.98331,0.98187,0.98047,0.9791,0.97775,0.97643,0.97514,0.97387,0.97259,0.97129,0.96997,0.96864,0.96729,0.96592,0.96453,0.96312,0.96168,0.9602,0.95867,0.9571,0.95548,0.95382,0.95212,0.95038,0.9486,0.94679,0.94494,0.94306,0.94114,0.93919,0.9372,0.93518,0.93314,0.93107,0.92897,0.92685,0.92472,0.92257,0.92041,0.91823,0.91604,0.91384,0.9116,0.90936,0.90711,0.90485,0.90258,0.90031,0.89803,0.89574,0.89344,0.89113,0.88882,0.8865,0.88417,0.88183,0.87948,0.87713,0.87477,0.87241,0.87004,0.86766,0.86527,0.86287,0.86047,0.85806,0.85564,0.85322,0.85079,0.84835,0.8459,0.84344,0.84096,0.83848,0.83599,0.83348,0.83095,0.8284,0.82583,0.82323,0.82062,0.81797,0.81529,0.81257,0.80983,0.80705,0.80424,0.80138,0.79846,0.79547,0.79243,0.78934],"RHO_E20":0.78934},"equilibrio":{"MMHG":0.1333224,"R_CAL":1.987204,"wilson_etanol_agua":{"dl12":325.0757,"dl21":953.2792,"V1":58.68,"V2":18.07},"antoine_etanol":{"baja":[8.1122,1592.864,226.184],"alta":[7.5867,1281.59,193.768],"corte":85},"agua_sat":[[1,0.65709],[1.5,0.68115],[2,0.70599],[2.5,0.73162],[3,0.75808],[3.5,0.78538],[4,0.81355],[4.5,0.8426],[5,0.87258],[5.5,0.90348],[6,0.93536],[6.5,0.96822],[7,1.00209],[7.5,1.03701],[8,1.073],[8.5,1.11008],[9,1.14829],[9.5,1.18765],[10,1.2282],[10.5,1.26996],[11,1.31297],[11.5,1.35725],[12,1.40285],[12.5,1.44978],[13,1.4981],[13.5,1.54782],[14,1.59898],[14.5,1.65163],[15,1.70579],[15.5,1.76151],[16,1.81882],[16.5,1.87775],[17,1.93836],[17.5,2.00067],[18,2.06473],[18.5,2.13059],[19,2.19827],[19.5,2.26784],[20,2.33932],[20.5,2.41276],[21,2.48822],[21.5,2.56573],[22,2.64534],[22.5,2.72711],[23,2.81107],[23.5,2.89729],[24,2.9858],[24.5,3.07666],[25,3.16993],[25.5,3.26565],[26,3.36389],[26.5,3.46469],[27,3.56811],[27.5,3.67421],[28,3.78305],[28.5,3.89469],[29,4.00918],[29.5,4.12659],[30,4.24697],[30.5,4.3704],[31,4.49693],[31.5,4.62663],[32,4.75957],[32.5,4.89582],[33,5.03543],[33.5,5.17849],[34,5.32506],[34.5,5.47521],[35,5.62902],[35.5,5.78655],[36,5.94789],[36.5,6.11311],[37,6.28229],[37.5,6.45551],[38,6.63284],[38.5,6.81436],[39,7.00016],[39.5,7.19033],[40,7.38494],[40.5,7.58408],[41,7.78784],[41.5,7.9963],[42,8.20956],[42.5,8.42771],[43,8.65083],[43.5,8.87903],[44,9.11239],[44.5,9.35102],[45,9.595],[45.5,9.84444],[46,10.09944],[46.5,10.36009],[47,10.62651],[47.5,10.8988],[48,11.17705],[48.5,11.46139],[49,11.75191],[49.5,12.04872],[50,12.35195],[50.5,12.66169],[51,12.97807],[51.5,13.30119],[52,13.63119],[52.5,13.96817],[53,14.31225],[53.5,14.66356],[54,15.02223],[54.5,15.38836],[55,15.7621],[55.5,16.14357],[56,16.53289],[56.5,16.93021],[57,17.33564],[57.5,17.74933],[58,18.17142],[58.5,18.60203],[59,19.04131],[59.5,19.4894],[60,19.94643],[60.5,20.41257],[61,20.88794],[61.5,21.3727],[62,21.867],[62.5,22.37098],[63,22.8848],[63.5,23.40862],[64,23.94259],[64.5,24.48686],[65,25.0416],[65.5,25.60696],[66,26.18312],[66.5,26.77023],[67,27.36846],[67.5,27.97798],[68,28.59896],[68.5,29.23157],[69,29.87599],[69.5,30.53238],[70,31.20093],[70.5,31.88182],[71,32.57522],[71.5,33.28132],[72,34.00031],[72.5,34.73237],[73,35.47769],[73.5,36.23646],[74,37.00887],[74.5,37.79512],[75,38.5954],[75.5,39.4099],[76,40.23884],[76.5,41.08241],[77,41.94082],[77.5,42.81427],[78,43.70297],[78.5,44.60712],[79,45.52695],[79.5,46.46266],[80,47.41447],[80.5,48.3826],[81,49.36727],[81.5,50.36869],[82,51.3871],[82.5,52.42272],[83,53.47577],[83.5,54.54649],[84,55.63511],[84.5,56.74186],[85,57.86697],[85.5,59.01069],[86,60.17326],[86.5,61.35492],[87,62.55591],[87.5,63.77647],[88,65.01687],[88.5,66.27734],[89,67.55815],[89.5,68.85953],[90,70.18177],[90.5,71.5251],[91,72.88979],[91.5,74.27612],[92,75.68433],[92.5,77.1147],[93,78.5675],[93.5,80.043],[94,81.54148],[94.5,83.06321],[95,84.60847],[95.5,86.17753],[96,87.7707],[96.5,89.38823],[97,91.03044],[97.5,92.6976],[98,94.39],[98.5,96.10795],[99,97.85173],[99.5,99.62165],[100,101.418],[100.5,103.24108],[101,105.09121],[101.5,106.96869],[102,108.87383],[102.5,110.80694],[103,112.76833],[103.5,114.75832],[104,116.77723],[104.5,118.82538],[105,120.90309],[105.5,123.01069],[106,125.1485],[106.5,127.31685],[107,129.51608],[107.5,131.74652],[108,134.00851],[108.5,136.30238],[109,138.62847],[109.5,140.98714],[110,143.37871],[110.5,145.80355],[111,148.262],[111.5,150.75442],[112,153.28115],[112.5,155.84256],[113,158.439],[113.5,161.07084],[114,163.73844],[114.5,166.44216],[115,169.18238],[115.5,171.95946],[116,174.77378],[116.5,177.62572],[117,180.51564],[117.5,183.44394],[118,186.41098],[118.5,189.41717],[119,192.46288],[119.5,195.5485],[120,198.67442],[120.5,201.84104],[121,205.04876],[121.5,208.29797],[122,211.58907],[122.5,214.92247],[123,218.29856],[123.5,221.71777],[124,225.1805],[124.5,228.68715],[125,232.23815],[125.5,235.83391],[126,239.47486],[126.5,243.1614],[127,246.89398],[127.5,250.673],[128,254.4989],[128.5,258.37212],[129,262.29308],[129.5,266.26222],[130,270.27998],[130.5,274.34679],[131,278.4631],[131.5,282.62936],[132,286.84601],[132.5,291.1135],[133,295.43228],[133.5,299.8028],[134,304.22553],[134.5,308.70091],[135,313.22942],[135.5,317.81151],[136,322.44765],[136.5,327.1383],[137,331.88394],[137.5,336.68504],[138,341.54207],[138.5,346.45551],[139,351.42584],[139.5,356.45355],[140,361.5391],[140.5,366.68299],[141,371.88572],[141.5,377.14776],[142,382.46961],[142.5,387.85177],[143,393.29473],[143.5,398.79899],[144,404.36506],[144.5,409.99344],[145,415.68464],[145.5,421.43916],[146,427.25752],[146.5,433.14023],[147,439.0878],[147.5,445.10075],[148,451.17961],[148.5,457.32489],[149,463.53712],[149.5,469.81683],[150,476.16454],[150.5,482.58079],[151,489.06611],[151.5,495.62103],[152,502.24611],[152.5,508.94186],[153,515.70884],[153.5,522.5476],[154,529.45867],[154.5,536.44262],[155,543.49998],[155.5,550.63132],[156,557.83718],[156.5,565.11814],[157,572.47474],[157.5,579.90755],[158,587.41714],[158.5,595.00407],[159,602.66891],[159.5,610.41224],[160,618.23462],[160.5,626.13664],[161,634.11886],[161.5,642.18188],[162,650.32627],[162.5,658.55262],[163,666.86152],[163.5,675.25354],[164,683.7293],[164.5,692.28937],[165,700.93435],[165.5,709.66485],[166,718.48145],[166.5,727.38477],[167,736.37541],[167.5,745.45397],[168,754.62107],[168.5,763.8773],[169,773.22329],[169.5,782.65966],[170,792.18701],[170.5,801.80596],[171,811.51715],[171.5,821.32119],[172,831.2187],[172.5,841.21032],[173,851.29667],[173.5,861.47839],[174,871.75611],[174.5,882.13047],[175,892.6021],[175.5,903.17165],[176,913.83976],[176.5,924.60707],[177,935.47423],[177.5,946.4419],[178,957.51071],[178.5,968.68132],[179,979.95439],[179.5,991.33058],[180,1002.81054],[180.5,1014.39493],[181,1026.08443],[181.5,1037.87969],[182,1049.78139],[182.5,1061.79018],[183,1073.90675],[183.5,1086.13177],[184,1098.46592],[184.5,1110.90986],[185,1123.46429],[185.5,1136.12988],[186,1148.90732],[186.5,1161.79729],[187,1174.80049],[187.5,1187.9176],[188,1201.14932],[188.5,1214.49633],[189,1227.95935],[189.5,1241.53905],[190,1255.23616],[190.5,1269.05136],[191,1282.98536],[191.5,1297.03887],[192,1311.2126],[192.5,1325.50725],[193,1339.92355],[193.5,1354.46221],[194,1369.12393],[194.5,1383.90945],[195,1398.81948],[195.5,1413.85474],[196,1429.01596],[196.5,1444.30387],[197,1459.71919],[197.5,1475.26266],[198,1490.93501],[198.5,1506.73697],[199,1522.66928],[199.5,1538.73267],[200,1554.9279]]},"caso":{"carga":{"x0":0.0329529,"n0":519.9499046,"burbuja_bogota":{"T":84.1180921,"y":0.2635656,"vol":55.6180493,"K":7.9982474,"alfa":10.502879}},"trapecios":{"6":{"filas":[{"xW":0.0329529,"f":4.3363412,"area":0,"I":0,"nW_n0":1,"psi":0},{"xW":0.0281834,"f":4.744177,"area":0.021655,"I":0.021655,"nW_n0":0.9785778,"psi":0.0214222},{"xW":0.0234138,"f":5.3717613,"area":0.0241243,"I":0.0457793,"nW_n0":0.9552528,"psi":0.0447472},{"xW":0.0186442,"f":6.2694609,"area":0.0277617,"I":0.0735411,"nW_n0":0.929098,"psi":0.070902},{"xW":0.0138747,"f":7.7976722,"area":0.033547,"I":0.1070881,"nW_n0":0.8984466,"psi":0.1015534},{"xW":0.0091051,"f":10.9476283,"area":0.0447034,"I":0.1517915,"nW_n0":0.8591674,"psi":0.1408326},{"xW":0.0043356,"f":21.0722658,"area":0.0763604,"I":0.2281518,"nW_n0":0.7960034,"psi":0.2039966}],"I_trapecios":0.2281518,"I_fino":0.2206066,"error_pct":3.4202049},"12":{"filas":[{"xW":0.0329529,"f":4.3363412,"area":0,"I":0,"nW_n0":1,"psi":0},{"xW":0.0305681,"f":4.5236422,"area":0.0105646,"I":0.0105646,"nW_n0":0.9894911,"psi":0.0105089},{"xW":0.0281834,"f":4.744177,"area":0.0110509,"I":0.0216154,"nW_n0":0.9786165,"psi":0.0213835},{"xW":0.0257986,"f":5.0501504,"area":0.0116787,"I":0.0332941,"nW_n0":0.9672541,"psi":0.0327459},{"xW":0.0234138,"f":5.3717613,"area":0.012427,"I":0.045721,"nW_n0":0.9553084,"psi":0.0446916},{"xW":0.021029,"f":5.7686077,"area":0.0132837,"I":0.0590047,"nW_n0":0.9427023,"psi":0.0572977},{"xW":0.0186442,"f":6.2694609,"area":0.0143541,"I":0.0733588,"nW_n0":0.9292674,"psi":0.0707326},{"xW":0.0162595,"f":6.9200869,"area":0.0157271,"I":0.0890858,"nW_n0":0.914767,"psi":0.085233},{"xW":0.0138747,"f":7.7976722,"area":0.0175493,"I":0.1066351,"nW_n0":0.8988536,"psi":0.1011464},{"xW":0.0114899,"f":9.0436542,"area":0.0200814,"I":0.1267166,"nW_n0":0.8809833,"psi":0.1190167},{"xW":0.0091051,"f":10.9476283,"area":0.0238374,"I":0.150554,"nW_n0":0.8602313,"psi":0.1397687},{"xW":0.0067203,"f":14.209748,"area":0.0299974,"I":0.1805514,"nW_n0":0.8348098,"psi":0.1651902},{"xW":0.0043356,"f":21.0722658,"area":0.0420699,"I":0.2226213,"nW_n0":0.8004179,"psi":0.1995821}],"I_trapecios":0.2226213,"I_fino":0.2206066,"error_pct":0.9132204}}},"columna":{"N":5,"xD_obj":0.7003873,"escalones_composicion":[{"xW":0.0329529,"R":2.0344551,"escalera":[[0.7003873,0.7003873],[0.5848786,0.7003873],[0.5848786,0.6229443],[0.3944095,0.6229443],[0.3944095,0.495244],[0.1453861,0.495244],[0.1453861,0.3282859],[0.0488485,0.3282859],[0.0488485,0.2635621],[0.0329529,0.2635621]],"x_etapas":[0.5848786,0.3944095,0.1453861,0.0488485,0.0329529],"pendiente":0.6704515,"ordenada":0.2308115},{"xW":0.016,"R":4.0062885,"escalera":[[0.7003873,0.7003873],[0.5848786,0.7003873],[0.5848786,0.6079513],[0.3559105,0.6079513],[0.3559105,0.4247193],[0.0886115,0.4247193],[0.0886115,0.210813],[0.0236162,0.210813],[0.0236162,0.1588004],[0.016,0.1588004]],"x_etapas":[0.5848786,0.3559105,0.0886115,0.0236162,0.016],"pendiente":0.8002512,"ordenada":0.1399015},{"xW":0.005,"R":12.860152,"escalera":[[0.7003873,0.7003873],[0.5848786,0.7003873],[0.5848786,0.5932124],[0.31917,0.5932124],[0.31917,0.3466745],[0.0545552,0.3466745],[0.0545552,0.1011515],[0.0091797,0.1011515],[0.0091797,0.0590499],[0.005,0.0590499]],"x_etapas":[0.5848786,0.31917,0.0545552,0.0091797,0.005],"pendiente":0.9278507,"ordenada":0.0505324}]}};
/* El equilibrio del etanol con agua a 73,7 kPa, el grado alcohólico en volumen, el flash y la integral de Rayleigh. */
(function () {
  'use strict';
  var F = window.LOTES;
  if (!F) return;
  var EQ = F.equilibrio, CT = F.constantes, M = {};
  var P = CT.P_BOGOTA;

  function entre(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function biseccion(f, a, b, n) {
    var fa = f(a);
    for (var i = 0; i < (n || 70); i++) { var c = (a + b) / 2, fc = f(c); if ((fc < 0) === (fa < 0)) { a = c; fa = fc; } else b = c; }
    return (a + b) / 2;
  }
  // el agua saturada de IAPWS-95 cada 0,5 K, interpolada en el logaritmo; la Antoine del etanol, partida en 85 °C
  var SAT = EQ.agua_sat;
  function pvW(T) {
    var i = entre(Math.floor((T - SAT[0][0]) / 0.5 + 1e-9), 0, SAT.length - 2), a = SAT[i], b = SAT[i + 1], f = (T - a[0]) / (b[0] - a[0]);
    return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * f);
  }
  function pvE(T) {
    var a = T <= EQ.antoine_etanol.corte ? EQ.antoine_etanol.baja : EQ.antoine_etanol.alta;
    return Math.pow(10, a[0] - a[1] / (T + a[2])) * EQ.MMHG;
  }
  // Wilson de dos componentes (eq-ef-wilson): γ del etanol y del agua
  function gamma(x, T) {
    var w = EQ.wilson_etanol_agua, Tk = T + 273.15, l12 = w.V2 / w.V1 * Math.exp(-w.dl12 / (EQ.R_CAL * Tk)), l21 = w.V1 / w.V2 * Math.exp(-w.dl21 / (EQ.R_CAL * Tk));
    var x2 = 1 - x, a = x + l12 * x2, b = x2 + l21 * x, t = l12 / a - l21 / b;
    return [Math.exp(-Math.log(a) + x2 * t), Math.exp(-Math.log(b) - x * t)];
  }
  // la burbuja de un líquido de fracción x a la presión p: T y el vapor y
  function burbuja(x, p) {
    p = p || P;
    var T = biseccion(function (t) { var g = gamma(x, t); return x * g[0] * pvE(t) + (1 - x) * g[1] * pvW(t) - p; }, 40, 120, 60);
    var g = gamma(x, T);
    return { T: T, y: x * g[0] * pvE(T) / p };
  }

  // La tabla de equilibrio y(x) y T(x), de 0 al azeótropo: más fina cerca de 0, donde la curva sube de golpe
  var XAZ = (function () {
    return biseccion(function (x) { var b = burbuja(x); return b.y - x; }, 0.7, 0.9999 - 0.1, 40);
  }());
  var XS = [], YS = [], TS = [];
  (function () {
    var x = 0;
    while (x < 0.1) { XS.push(x); x += 0.0004; }
    while (x < XAZ) { XS.push(x); x += 0.002; }
    XS.push(XAZ);
    XS.forEach(function (xx) { var b = burbuja(xx); YS.push(xx === XAZ ? XAZ : b.y); TS.push(b.T); });
  }());
  function interp(xs, ys, v) {
    var lo = 0, hi = xs.length - 1;
    if (v <= xs[0]) return ys[0];
    if (v >= xs[hi]) return ys[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (xs[m] <= v) lo = m; else hi = m; }
    return ys[lo] + (ys[hi] - ys[lo]) * (v - xs[lo]) / (xs[hi] - xs[lo]);
  }
  M.y = function (x) { return interp(XS, YS, x); };
  M.T = function (x) { return interp(XS, TS, x); };

  // El grado alcohólico en volumen a 20 °C (eq-dl-grado) con la tabla de densidades del Perry (2-112)
  var RHO = CT.RHO20, RE = CT.RHO_E20;
  function rho20(w) { var k = entre(w * 100, 0, 99.999999), i = Math.floor(k); return RHO[i] + (RHO[i + 1] - RHO[i]) * (k - i); }
  M.x2w = function (x) { return x * CT.M_E / (x * CT.M_E + (1 - x) * CT.M_W); };
  M.vol = function (x) { var w = M.x2w(x); return 100 * w * rho20(w) / RE; };

  // Un flash de equilibrio que vaporiza la fracción psi de un líquido x (eq-df-binario del 30): el líquido que queda
  M.flash = function (x, psi) {
    return biseccion(function (xl) { return psi * M.y(xl) + (1 - psi) * xl - x; }, 1e-9, x, 60);
  };
  // N flashes iguales que juntos vaporizan psiTot de la carga, retirando el vapor de cada uno
  M.flashes = function (x0, psiTot, N) {
    var f = 1 - Math.pow(1 - psiTot, 1 / N), x = x0, nl = 1, et = 0, pasos = [];
    for (var k = 0; k < N; k++) {
      var xl = M.flash(x, f), yv = M.y(xl);
      pasos.push({ antes: x, despues: xl, y: yv, T: M.T(xl), psi: 1 - nl * (1 - f) });
      et += nl * f * yv; nl *= 1 - f; x = xl;
    }
    return { xW: x, xbar: et / (1 - nl), psi: 1 - nl, psi_k: f, pasos: pasos };
  };
  // Rayleigh por trapecios, de x0 hasta que la fracción destilada llega a psiTot (eq-dl-rayleigh y eq-dl-promedio)
  M.rayleigh = function (x0, psiTot, pasoX) {
    pasoX = pasoX || 2e-5;
    var x = x0, I = 0, fa = 1 / (M.y(x) - x), xs = x0, r = 1;
    while (1 - Math.exp(-I) < psiTot && x > pasoX * 2) {
      var xn = x - pasoX, fb = 1 / (M.y(xn) - xn), dI = (x - xn) * (fa + fb) / 2;
      if (1 - Math.exp(-(I + dI)) >= psiTot) { var f = (-Math.log(1 - psiTot) - I) / dI; xs = x - f * pasoX; I = -Math.log(1 - psiTot); break; }
      I += dI; x = xn; fa = fb; xs = x;
    }
    r = Math.exp(-I);
    return { xW: xs, psi: 1 - r, xbar: (x0 - r * xs) / (1 - r), I: I };
  };

  window.LOTES_M = M;
}());

(function () {
  'use strict';
  var s = ZB.s, D = ZB.dib, K = D.col, n = ZB.num, TR = ZB.tramo, L = ZB.lerp;
  var PA = window.PALETA, GR = PA.graficas;
  var AZ = K.serie[0], OL = K.serie[1], NA = K.serie[2], REF = K.ref, TXT = GR.texto || K.tinta, AMA = K.amarillo;
  var F = window.LOTES, M = window.LOTES_M;
  if (!F || !M) return;
  var CT = F.constantes, CA = F.caso, X0 = CA.carga.x0, N0 = CA.carga.n0, COLM = F.columna;

  /* === utilidades === */
  function m(x, d) { return n(x, d).replace(',', '{,}').replace(/[ \u202f]/g, '\\,'); }   // un número dentro de $…$
  function entre(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function grupo(padre, op) { return s('g', { opacity: op == null ? 0 : op }, padre); }
  function ver(el, t) { D.ver(el, t); }
  function txt(padre, x, y, str, o) { o = o || {}; return D.t(padre, x, y, str, { tam: o.tam || 13, peso: o.peso, ancla: o.ancla, color: o.color || K.tinta2, halo: o.halo }); }
  function dTrazo(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  function panel(svg, x, y, n0, paso) {
    var g = grupo(svg, 0), ls = [];
    for (var i = 0; i < n0; i++) ls.push(txt(g, x, y + i * (paso || 22), '', { tam: 13, color: TXT, peso: 600 }));
    return { g: g, poner: function (arr, op) { ls.forEach(function (l, i) { D.ponerTexto(l, arr[i] || ''); }); ver(g, op); } };
  }
  function clip(svg, id, x, y, w, h) { var d = s('defs', {}, svg), c = s('clipPath', { id: id }, d); s('rect', { x: x, y: y, width: w, height: h }, c); }
  function aro(padre, x, y, o) { o = o || {}; return s('circle', { cx: x, cy: y, r: o.r || 5, fill: o.relleno || K.blanco, stroke: o.borde || K.tinta, 'stroke-width': 1.8 }, padre); }
  function mover(el, x, y) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); }
  function linea(padre, x1, y1, x2, y2, o) {
    o = o || {};
    return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: o.color || K.tinta, 'stroke-width': o.ancho || 1.6, 'stroke-dasharray': o.guion || 'none' }, padre);
  }
  function fijar(l, x1, y1, x2, y2) { l.setAttribute('x1', x1.toFixed(1)); l.setAttribute('y1', y1.toFixed(1)); l.setAttribute('x2', x2.toFixed(1)); l.setAttribute('y2', y2.toFixed(1)); }
  function curvaEq(xmax, paso) { var out = []; for (var x = 0; x <= xmax + 1e-9; x += paso) out.push([x, M.y(x)]); return out; }
  var pasoXY = 0.002;

  /* ---------- 1. La escalera de N flashes ---------- */
  var PSI = 0.20, NF = 5, R5 = M.flashes(X0, PSI, NF), R100 = M.flashes(X0, PSI, 100), RR = M.rayleigh(X0, PSI);
  var T0 = CA.carga.burbuja_bogota.T, Y0B = CA.carga.burbuja_bogota.y, V0B = CA.carga.burbuja_bogota.vol;
  var V5 = M.vol(R5.xbar), V100 = M.vol(R100.xbar), VR = M.vol(RR.xbar);
  ZB.animacion('flashes', {
    vista: [0, 0, 720, 420],
    alt: 'La carga de 10 litros con 10 % vol de etanol, con x = 0,0330, sube por el diagrama temperatura-composición del etanol con agua a 73,7 kPa. Hierve a ' + n(T0, 2) + ' °C y el primer vapor tiene y = ' + n(Y0B, 4) + '. Cada uno de cinco flashes iguales vaporiza ' + n(100 * R5.psi_k, 2) + ' % del líquido que le llega: se retira el vapor y el líquido, con menos etanol, pasa al siguiente a una temperatura mayor, de modo que la escalera sube por la curva de burbuja. Al cabo de los cinco, x_W = ' + n(R5.xW, 5) + ' y el destilado acumulado tiene ' + n(V5, 2) + ' % vol. Con cien flashes, ' + n(V100, 2) + ' % vol, y con infinitos, que es la integral de Rayleigh, ' + n(VR, 2) + ' % vol.',
    montar: function (svg) {
      var S = {};
      var o = { x: 64, y: 44, w: 340, h: 300, xmin: 0, xmax: 0.30, ymin: 80, ymax: 92, xt: [0, 0.1, 0.2, 0.3], yt: [80, 84, 88, 92], dx: 1, xr: 'x, y (etanol)', yr: 'T (°C)' };
      var e = S.e = D.ejes(svg, o);
      clip(svg, 'fl-c', o.x, o.y, o.w, o.h);
      var cl = s('g', { 'clip-path': 'url(#fl-c)' }, svg);
      var bur = [], roc = [];
      for (var x = 0; x <= 0.30 + 1e-9; x += 0.002) bur.push([e.X(x), e.Y(M.T(x))]);
      for (var x2 = 0; x2 <= 0.12; x2 += 0.0005) { var yy = M.y(x2); if (yy <= 0.30) roc.push([e.X(yy), e.Y(M.T(x2))]); }
      s('path', { d: dTrazo(bur), fill: 'none', stroke: AZ, 'stroke-width': 2.6 }, cl);
      s('path', { d: dTrazo(roc), fill: 'none', stroke: NA, 'stroke-width': 2.6 }, cl);
      txt(svg, e.X(0.06) + 6, e.Y(M.T(0.06)) + 4, 'líquido', { color: AZ, peso: 650, halo: K.blanco });
      txt(svg, e.X(0.285), e.Y(84.4), 'vapor', { color: NA, peso: 650, halo: K.blanco, ancla: 'end' });
      // los cien flashes, finos, y los cinco, gruesos
      S.f100 = grupo(svg, 0);
      var g100 = s('g', { 'clip-path': 'url(#fl-c)' }, S.f100), Tp = M.T(X0);
      R100.pasos.forEach(function (p) {
        linea(g100, e.X(p.antes), e.Y(Tp), e.X(p.antes), e.Y(p.T), { color: REF, ancho: 0.8 });
        linea(g100, e.X(p.despues), e.Y(p.T), e.X(p.y), e.Y(p.T), { color: K.tinta2, ancho: 0.8 });
        Tp = p.T;
      });
      S.f5 = []; var Tq = M.T(X0);
      R5.pasos.forEach(function (p, j) {
        var g = grupo(svg, 0), cg = s('g', { 'clip-path': 'url(#fl-c)' }, g);
        var v = linea(cg, 0, 0, 0, 0, { color: REF, ancho: 1.3, guion: '3 3' }), t = linea(cg, 0, 0, 0, 0, { color: K.tinta, ancho: 2 });
        var pl = aro(cg, e.X(p.despues), e.Y(p.T), { r: 4.6, borde: AZ }), pv = aro(cg, e.X(p.y), e.Y(p.T), { r: 4.6, borde: NA });
        txt(g, e.X(p.y) + 8, e.Y(p.T) + 4, String(j + 1), { tam: 12, color: K.tinta, peso: 700, halo: K.blanco });
        S.f5.push({ g: g, v: v, t: t, pl: pl, pv: pv, x: p, T: Tq }); Tq = p.T;
      });
      S.pc = D.punto(svg, e.X(X0), e.Y(M.T(X0)), { r: 6.5, color: AMA });
      S.tc = grupo(svg, 0); txt(S.tc, e.X(X0) + 10, e.Y(M.T(X0)) + 18, 'carga', { tam: 12, color: K.tinta, peso: 700, halo: K.blanco });
      S.pf = D.punto(svg, e.X(R5.xW), e.Y(M.T(R5.xW)), { r: 6, color: AMA }); ver(S.pf, 0);
      S.tf = grupo(svg, 0); txt(S.tf, e.X(R5.xW) + 4, e.Y(M.T(R5.xW)) - 12, 'x_W', { tam: 12, color: K.tinta, peso: 700, halo: K.blanco });
      S.pn = panel(svg, 440, 80, 9, 22);
      return S;
    },
    pasos: [0, 1, 2, 3, 4, 5].map(function (k) {
      var p = R5.pasos;
      var textos = [
        'La carga, de 10 L con 10 % vol de etanol, tiene $x$ = ' + n(X0, 4) + ' y hierve a ' + n(T0, 2) + ' °C en Bogotá. En el diagrama es el punto sobre la curva de burbuja, y el primer vapor que sale tiene $y$ = ' + n(Y0B, 4) + ', ' + n(V0B, 1) + ' % vol.',
        'Un flash vaporiza ' + n(100 * R5.psi_k, 2) + ' % del líquido. La mezcla se calienta hasta ' + n(p[0].T, 2) + ' °C, y la horizontal une el líquido, con $x$ = ' + n(p[0].despues, 4) + ', con el vapor, con $y$ = ' + n(p[0].y, 4) + '. El vapor se retira.',
        'El líquido que queda pasa a un segundo flash igual. Como tiene menos etanol, su vapor es más pobre, $y$ = ' + n(p[1].y, 4) + ', y la temperatura sube a ' + n(p[1].T, 2) + ' °C: el líquido sube por la curva de burbuja.',
        'Los flashes tres, cuatro y cinco siguen el mismo camino. Cada vapor es más pobre que el anterior, y el líquido llega a $x_W$ = ' + n(R5.xW, 5) + ' a ' + n(p[4].T, 2) + ' °C.',
        'Los cinco vapores, juntos, forman el destilado acumulado: $\\bar{x}_D$ = ' + n(R5.xbar, 4) + ', ' + n(V5, 2) + ' % vol, con ' + n(100 * R5.psi, 0) + ' % de la carga destilada. Es menos que el primer vapor, de ' + n(V0B, 1) + ' % vol, porque se mezclan todos.',
        'Con flashes más pequeños y más numerosos la escalera se pega a la curva de burbuja: con cien flashes, $x_W$ = ' + n(R100.xW, 5) + ' y ' + n(V100, 2) + ' % vol. En el límite, la integral de Rayleigh da $x_W$ = ' + n(RR.xW, 5) + ' y ' + n(VR, 2) + ' % vol.'
      ];
      return {
        texto: textos[k], dur: k === 0 ? 1.4 : k === 3 ? 3 : 2.4,
        ir: function (S, t) {
          var e = S.e, u = k === 0 ? 0 : k === 1 ? TR(t, 0, 0.9) : k === 2 ? 1 + TR(t, 0, 0.9) : k === 3 ? 2 + 3 * TR(t, 0, 0.95) : 5;
          S.f5.forEach(function (f, j) {
            var q = entre(u - j, 0, 1), xa = e.X(f.x.antes), yP = e.Y(f.T), yT = e.Y(f.x.T), xl = e.X(f.x.despues), xv = e.X(f.x.y);
            var a = TR(q, 0, 0.4), b = TR(q, 0.4, 1);
            fijar(f.v, xa, yP, xa, L(yP, yT, a));
            fijar(f.t, xl, yT, L(xl, xv, b), yT);
            ver(f.g, q > 0 ? (k === 5 ? 0.35 : 1) : 0);
            ver(f.pl, b > 0.99 ? 1 : 0); ver(f.pv, b > 0.99 ? 1 : 0);
          });
          ver(S.f100, k === 5 ? 0.35 * TR(t, 0, 0.7) : 0);
          ver(S.pc, 1); ver(S.tc, k === 0 ? TR(t, 0.3, 1) : 0);
          ver(S.pf, k >= 3 ? (k === 3 ? TR(t, 0.8, 1) : 1) : 0); ver(S.tf, k >= 3 ? (k === 3 ? TR(t, 0.8, 1) : 1) : 0);
          var lin = [];
          if (k === 0) lin = ['x = ' + n(X0, 4), 'T = ' + n(T0, 2) + ' °C', 'primer vapor: y = ' + n(Y0B, 4)];
          else if (k <= 4) {
            var hasta = k === 1 ? 1 : k === 2 ? 2 : 5;
            for (var j = 0; j < hasta; j++) lin.push((j + 1) + '. x = ' + n(p[j].despues, 4) + ', y = ' + n(p[j].y, 4) + ', T = ' + n(p[j].T, 2) + ' °C');
            if (k === 4) { lin.push(''); lin.push('x_W = ' + n(R5.xW, 5)); lin.push('x̄_D = ' + n(R5.xbar, 4) + ', ' + n(V5, 2) + ' % vol'); }
          } else lin = ['5 flashes: ' + n(V5, 2) + ' % vol', '100 flashes: ' + n(V100, 2) + ' % vol', 'Rayleigh: ' + n(VR, 2) + ' % vol', '', 'x_W: ' + n(R5.xW, 5) + '; ' + n(R100.xW, 5) + '; ' + n(RR.xW, 5)];
          S.pn.poner(lin, 1);
        }
      };
    })
  });

  /* ---------- 2. La integral de Rayleigh por trapecios ---------- */
  var T6 = CA.trapecios['6'], T12 = CA.trapecios['12'], FI = T6.filas;
  function fR(x) { return 1 / (M.y(x) - x); }
  ZB.animacion('area', {
    vista: [0, 0, 720, 420],
    alt: 'La función 1/(y − x) de la ecuación de Rayleigh en función de la composición del líquido x, entre 0,0330 y 0,0043: sube de ' + n(FI[0].f, 2) + ' a ' + n(FI[6].f, 2) + ' porque y − x se achica cuando el líquido se agota de etanol. El área bajo la curva es la integral de Rayleigh. Seis trapecios de igual ancho, de 0,00477, dan ' + n(T6.I_trapecios, 4) + ', con un error de ' + n(T6.error_pct, 1) + ' % frente a la integral fina, ' + n(T6.I_fino, 4) + '. Con doce trapecios, ' + n(T12.I_trapecios, 4) + ', el error baja a ' + n(T12.error_pct, 1) + ' %. De la integral sale el líquido que queda, n_W/n_0 = e elevado a menos I.',
    montar: function (svg) {
      var S = {};
      var xa = FI[6].xW, xb = FI[0].xW;
      var o = { x: 64, y: 44, w: 340, h: 300, xmin: 0, xmax: 0.035, ymin: 0, ymax: 24, xt: [0, 0.01, 0.02, 0.03], yt: [0, 5, 10, 15, 20], dx: 2, xr: 'x_W, líquido', yr: '1/(y − x)' };
      var e = S.e = D.ejes(svg, o);
      S.tr = []; var gt = s('g', {}, svg);
      for (var i = 0; i < 6; i++) {
        var a = FI[i], b = FI[i + 1];
        var pol = s('path', { d: 'M' + e.X(a.xW) + ' ' + e.Y(0) + 'L' + e.X(a.xW) + ' ' + e.Y(a.f) + 'L' + e.X(b.xW) + ' ' + e.Y(b.f) + 'L' + e.X(b.xW) + ' ' + e.Y(0) + 'Z', fill: K.agua, stroke: K.tinta, 'stroke-width': 1.2, opacity: 0 }, gt);
        S.tr.push(pol);
      }
      S.fin = grupo(svg, 0); S.mal = [];
      for (var j = 0; j < 12; j++) {
        var u = T12.filas[j], v = T12.filas[j + 1];
        S.mal.push(s('path', { d: 'M' + e.X(u.xW) + ' ' + e.Y(0) + 'L' + e.X(u.xW) + ' ' + e.Y(u.f) + 'L' + e.X(v.xW) + ' ' + e.Y(v.f) + 'L' + e.X(v.xW) + ' ' + e.Y(0) + 'Z', fill: 'none', stroke: NA, 'stroke-width': 1.1 }, S.fin));
      }
      var pts = []; for (var x = xa; x <= xb + 1e-9; x += 0.0002) pts.push([e.X(x), e.Y(fR(x))]);
      S.cv = D.trazo(svg, dTrazo(pts), { color: K.tinta, ancho: 2.6 });
      S.pts = grupo(svg, 0); FI.forEach(function (f) { D.punto(S.pts, e.X(f.xW), e.Y(f.f), { r: 4.5, color: AMA }); });
      S.pn = panel(svg, 440, 80, 9, 22);
      S.cal = grupo(svg, 0);
      txt(S.cal, e.X(0.0045) + 4, e.Y(21.1) - 12, 'x_W final', { tam: 12, color: TXT, peso: 650, halo: K.blanco });
      return S;
    },
    pasos: [
      { texto: 'La ecuación de Rayleigh integra la función $1/(y - x)$. Con la carga en $x$ = ' + n(FI[0].xW, 4) + ' vale ' + n(FI[0].f, 2) + '; al agotarse el líquido, $y - x$ se achica y la función sube hasta ' + n(FI[6].f, 2) + ' en $x_W$ = ' + n(FI[6].xW, 5) + '.', dur: 2.4,
        ir: function (S, t) { S.cv.dibujar(TR(t, 0, 0.8)); ver(S.pts, 0); S.tr.forEach(function (p) { ver(p, 0); }); ver(S.fin, 0); ver(S.cal, TR(t, 0.8, 1)); S.pn.poner(['x_0 = ' + n(FI[0].xW, 4) + ': ' + n(FI[0].f, 2), 'x_W = ' + n(FI[6].xW, 5) + ': ' + n(FI[6].f, 2)], TR(t, 0.6, 1)); } },
      { texto: 'El área bajo la curva es $I = \\ln(n_0/n_W)$. Se parte el intervalo en seis anchos iguales de $\\Delta x$ = ' + n(FI[0].xW - FI[1].xW, 5) + ', y en cada uno la curva se reemplaza por una recta: un trapecio.', dur: 2.2,
        ir: function (S, t) { S.cv.dibujar(1); ver(S.pts, TR(t, 0, 0.8)); S.tr.forEach(function (p) { ver(p, 0); }); ver(S.fin, 0); ver(S.cal, 0); S.pn.poner(['6 intervalos', 'Δx = ' + n(FI[0].xW - FI[1].xW, 5)], 1); } },
      { texto: 'Cada trapecio aporta $\\Delta I = \\Delta x\\,(f_i + f_{i+1})/2$. Sumados de a uno, el área crece de ' + n(FI[1].I, 4) + ' a ' + n(FI[6].I, 4) + ', y con ella la fracción destilada.', dur: 3.6,
        ir: function (S, t) {
          S.cv.dibujar(1); ver(S.pts, 1); ver(S.fin, 0); ver(S.cal, 0);
          var u = 6 * TR(t, 0, 0.95), lin = [];
          S.tr.forEach(function (p, i) { ver(p, entre(u - i, 0, 1) * 0.85); });
          for (var i = 1; i <= 6; i++) if (u > i - 0.5) lin.push(i + '. ΔI = ' + n(FI[i].area, 4) + ', I = ' + n(FI[i].I, 4));
          S.pn.poner(lin, 1);
        } },
      { texto: 'Con $I$ = ' + n(T6.I_trapecios, 4) + ', el líquido que queda es $n_W/n_0 = e^{-I}$ = ' + n(FI[6].nW_n0, 4) + ', es decir, $\\Psi$ = ' + n(FI[6].psi, 4) + '. La integral fina da ' + n(T6.I_fino, 4) + ': los seis trapecios se pasan ' + n(T6.error_pct, 1) + ' %, porque la curva es cóncava hacia arriba.', dur: 2.6,
        ir: function (S, t) { S.cv.dibujar(1); ver(S.pts, 1); S.tr.forEach(function (p) { ver(p, 0.85); }); ver(S.fin, 0); ver(S.cal, 0); S.pn.poner(['I (6 trapecios) = ' + n(T6.I_trapecios, 4), 'I (integral fina) = ' + n(T6.I_fino, 4), 'error: ' + n(T6.error_pct, 1) + ' %', '', 'n_W/n_0 = ' + n(FI[6].nW_n0, 4), 'Ψ = ' + n(FI[6].psi, 4)], 1); } },
      { texto: 'Con doce trapecios, en trazo naranja, $I$ = ' + n(T12.I_trapecios, 4) + ' y el error baja a ' + n(T12.error_pct, 1) + ' %. Al doblar los intervalos el error se divide por unos cuatro, como en cualquier regla del trapecio.', dur: 2.6,
        ir: function (S, t) { S.cv.dibujar(1); ver(S.pts, 1); S.tr.forEach(function (p) { ver(p, 0.35); }); ver(S.fin, TR(t, 0, 0.7)); ver(S.cal, 0); S.pn.poner(['I (12 trapecios) = ' + n(T12.I_trapecios, 4), 'I (integral fina) = ' + n(T12.I_fino, 4), 'error: ' + n(T12.error_pct, 1) + ' %'], 1); } }
    ]
  });

  /* ---------- 3. Los escalones de la columna, a composición constante ---------- */
  var ESC = COLM.escalones_composicion, XDC = COLM.xD_obj, NCOL = COLM.N;
  var COLI = [AZ, OL, NA];
  ZB.animacion('escalones', {
    vista: [0, 0, 720, 420],
    alt: 'El diagrama de McCabe y Thiele de una columna con cinco etapas, cuatro platos y el calderín, que mantiene el destilado en x_D = ' + n(XDC, 3) + ' mientras el calderín se agota. Al comienzo, con x_W = ' + n(ESC[0].xW, 3) + ', basta una razón de reflujo de ' + n(ESC[0].R, 2) + ': la recta de operación parte de la diagonal en x_D y la escalera de cinco etapas llega justo al calderín. Cuando el calderín baja a ' + n(ESC[1].xW, 3) + ', el reflujo debe subir a ' + n(ESC[1].R, 2) + ', y cerca del final, con ' + n(ESC[2].xW, 3) + ', a ' + n(ESC[2].R, 1) + ': la recta se acerca cada vez más a la diagonal.',
    montar: function (svg) {
      var S = {};
      var o = { x: 64, y: 40, w: 330, h: 300, xmin: 0, xmax: 0.8, ymin: 0, ymax: 0.8, xt: [0, 0.2, 0.4, 0.6, 0.8], yt: [0, 0.2, 0.4, 0.6, 0.8], dx: 1, dy: 1, xr: 'x, fracción molar de etanol en el líquido', yr: 'y' };
      var e = S.e = D.ejes(svg, o);
      clip(svg, 'es-c', o.x, o.y, o.w, o.h);
      linea(svg, e.X(0), e.Y(0), e.X(0.8), e.Y(0.8), { color: REF, ancho: 1.4, guion: '5 4' });
      s('path', { d: dTrazo(curvaEq(0.8, 0.004).map(function (q) { return [e.X(q[0]), e.Y(q[1])]; })), fill: 'none', stroke: K.tinta, 'stroke-width': 2.4 }, svg);
      S.xd = grupo(svg, 1); D.punto(S.xd, e.X(XDC), e.Y(XDC), { r: 6, color: AMA });
      txt(S.xd, e.X(XDC) - 8, e.Y(XDC) - 12, 'x_D = ' + n(XDC, 3), { tam: 12, color: K.tinta, peso: 700, halo: K.blanco, ancla: 'end' });
      S.xw = grupo(svg, 0);                                       // el calderín de la carga, solo en el primer paso
      linea(S.xw, e.X(ESC[0].xW), e.Y(0), e.X(ESC[0].xW), e.Y(ESC[0].escalera[ESC[0].escalera.length - 1][1]), { color: K.tinta, ancho: 1.4, guion: '3 3' });
      D.punto(S.xw, e.X(ESC[0].xW), e.Y(0), { r: 5, color: AMA });
      txt(S.xw, e.X(ESC[0].xW) + 9, e.Y(0) - 9, 'x_W = ' + n(ESC[0].xW, 3), { tam: 12, color: K.tinta, peso: 700, halo: K.blanco });
      S.it = ESC.map(function (q, i) {
        var g = grupo(svg, 0), cg = s('g', { 'clip-path': 'url(#es-c)' }, g);
        var op = linea(cg, e.X(XDC), e.Y(XDC), e.X(0), e.Y(q.ordenada), { color: COLI[i], ancho: 1.4, guion: '5 4' });
        var ps = q.escalera.map(function (p) { return [e.X(p[0]), e.Y(p[1])]; });
        var cam = s('path', { d: dTrazo(ps), fill: 'none', stroke: COLI[i], 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, cg);
        var fin = aro(cg, ps[ps.length - 1][0], ps[ps.length - 1][1], { r: 4.4, borde: COLI[i] });
        var len = 0; try { len = cam.getTotalLength(); } catch (er) { len = 1000; }
        return { g: g, op: op, cam: cam, fin: fin, len: len, c: COLI[i] };
      });
      S.pn = panel(svg, 440, 80, 8, 22);
      return S;
    },
    pasos: [
      { texto: 'La columna tiene cinco etapas, cuatro platos y el calderín, y debe sacar el destilado siempre en $x_D$ = ' + n(XDC, 3) + '. En el diagrama es el punto de la diagonal desde el que parte la recta de operación; el calderín, con el líquido de la carga, está abajo, en $x_W$ = ' + n(ESC[0].xW, 3) + '.', dur: 2,
        ir: function (S, t) { ver(S.xw, TR(t, 0.3, 0.8)); S.it.forEach(function (q) { ver(q.g, 0); }); S.pn.poner(['x_D = ' + n(XDC, 3), 'x_W = ' + n(ESC[0].xW, 3), '5 etapas: 4 platos y el calderín'], TR(t, 0.3, 1)); } },
      { texto: 'Al comienzo basta una razón de reflujo $R_D$ = ' + n(ESC[0].R, 2) + '. La recta de operación pasa por $(x_D, x_D)$ con pendiente $R_D/(R_D + 1)$, y la escalera, que alterna la curva de equilibrio y la recta, llega a $x_W$ justo con la quinta etapa.', dur: 3.2,
        ir: function (S, t) { pinta(S, 0, TR(t, 0, 0.9), [1, 0, 0]); S.pn.poner(['inicio', 'x_W = ' + n(ESC[0].xW, 3), 'R_D = ' + n(ESC[0].R, 2), 'pendiente ' + n(ESC[0].pendiente, 3)], 1); } },
      { texto: 'Con el líquido más pobre, $x_W$ = ' + n(ESC[1].xW, 3) + ', la misma recta no alcanza: hacen falta más etapas. Con las cinco que hay, solo sirve una recta más empinada, la de $R_D$ = ' + n(ESC[1].R, 2) + ', que pone la escalera de nuevo sobre el calderín.', dur: 3.2,
        ir: function (S, t) { pinta(S, 1, TR(t, 0, 0.9), [0.3, 1, 0]); S.pn.poner(['a la mitad', 'x_W = ' + n(ESC[1].xW, 3), 'R_D = ' + n(ESC[1].R, 2), 'pendiente ' + n(ESC[1].pendiente, 3)], 1); } },
      { texto: 'Cerca del final, con $x_W$ = ' + n(ESC[2].xW, 3) + ', el reflujo tiene que subir a $R_D$ = ' + n(ESC[2].R, 1) + ': la recta queda casi sobre la diagonal y casi todo el vapor vuelve a la columna.', dur: 3.2,
        ir: function (S, t) { pinta(S, 2, TR(t, 0, 0.9), [0.3, 0.3, 1]); S.pn.poner(['cerca del final', 'x_W = ' + n(ESC[2].xW, 3), 'R_D = ' + n(ESC[2].R, 1), 'pendiente ' + n(ESC[2].pendiente, 3)], 1); } },
      { texto: 'Para mantener $x_D$ = ' + n(XDC, 3) + ' hay que subir el reflujo de ' + n(ESC[0].R, 2) + ' a ' + n(ESC[2].R, 1) + ' a medida que se agota el calderín, y cada mol destilado pide cada vez más vapor: $R_D + 1$ mol de vapor por mol de destilado.', dur: 2.6,
        ir: function (S, t) { pinta(S, 2, 1, [1, 1, 1]); S.pn.poner(['R_D: ' + n(ESC[0].R, 2) + ' → ' + n(ESC[1].R, 2) + ' → ' + n(ESC[2].R, 1), 'x_W: ' + n(ESC[0].xW, 3) + ' → ' + n(ESC[1].xW, 3) + ' → ' + n(ESC[2].xW, 3), 'x_D = ' + n(XDC, 3) + ' siempre'], 1); } }
    ]
  });
  function pinta(S, activo, f, vis) {                            // la escalera del instante activo se dibuja de 0 a f; los demás, completos o apagados
    ver(S.xw, 0);
    S.it.forEach(function (q, i) {
      var op = vis[i];
      ver(q.g, op > 0 ? (i === activo ? 1 : Math.min(1, op)) : 0);
      var u = i === activo ? f : 1;
      q.cam.setAttribute('stroke-dasharray', q.len + ' ' + q.len); q.cam.setAttribute('stroke-dashoffset', q.len * (1 - u));
      ver(q.fin, u > 0.98 ? 1 : 0); ver(q.op, i === activo ? Math.min(1, f * 3) : 1);
    });
  }
}());
