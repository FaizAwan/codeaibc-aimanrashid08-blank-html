// Your JavaScript goes here.
(function () {
  "use strict";
  var clicks = 0;
  document.getElementById("hello").addEventListener("click", function () {
    clicks += 1;
    document.getElementById("out").textContent = "Button clicked " + clicks + (clicks === 1 ? " time." : " times.");
  });
  document.getElementById("yr").textContent = new Date().getFullYear();
})();
