/* ============================================================
   Glowing Lamp Login Form — behaviour
   ============================================================ */
(function(){
  "use strict";
  var root   = document.documentElement;
  var stage  = document.getElementById("stage");
  var card   = document.getElementById("card");
  var knob   = document.getElementById("knob");
  var cord   = document.getElementById("cord");
  var pull   = document.getElementById("pullWrap");
  var hint   = document.getElementById("hint");
  var msg    = document.getElementById("msg");
  var lampOn = true;
  var soundOn = true;
  var mode = "in"; /* "in" = Sign In, "up" = Sign Up */

  /* ---------- dust / star specks ---------- */
  var stars = document.getElementById("stars");
  for (var i = 0; i < 90; i++){
    var s = document.createElement("i");
    var size = (Math.random() * 2 + 1).toFixed(1);
    s.style.width = s.style.height = size + "px";
    s.style.left = (Math.random() * 100) + "%";
    s.style.top  = (Math.random() * 100) + "%";
    s.style.animationDelay = (Math.random() * 3.6) + "s";
    stars.appendChild(s);
  }

  /* ---------- soft lamp click (WebAudio) ---------- */
  var audioCtx = null;
  function playClick(){
    if (!soundOn) return;
    try{
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      [0, 0.07].forEach(function(offset, idx){
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(idx ? 1250 : 1900, t + offset);
        osc.frequency.exponentialRampToValueAtTime(320, t + offset + 0.045);
        gain.gain.setValueAtTime(0.14, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.055);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t + offset); osc.stop(t + offset + 0.06);
      });
    }catch(e){ /* audio unavailable — stay silent */ }
  }

  /* ---------- lamp on / off ---------- */
  function setLamp(on){
    lampOn = on;
    document.body.classList.toggle("is-off", !on);
    knob.setAttribute("aria-expanded", String(on));
    knob.setAttribute("aria-label", on ? "Pull to turn the lamp off"
                                       : "Pull to turn the lamp on");
    hint.innerHTML = on ? "Pull to turn <b>off</b>" : "Pull to turn <b>on</b>";
    if (on){
      card.removeAttribute("inert");
      card.removeAttribute("aria-hidden");
      stage.classList.remove("flicker");
      void stage.offsetWidth;              /* restart the flicker */
      stage.classList.add("flicker");
    }else{
      card.setAttribute("inert", "");
      card.setAttribute("aria-hidden", "true");
    }
    playClick();
  }

  /* Pull-string: click, or drag the knob down and release.
     The cord stretches while dragging, then springs back. */
  var dragStartY = null, dragDy = 0;
  knob.addEventListener("pointerdown", function(e){
    dragStartY = e.clientY; dragDy = 0;
    pull.classList.remove("spring");
    knob.setPointerCapture(e.pointerId);
  });
  knob.addEventListener("pointermove", function(e){
    if (dragStartY === null) return;
    dragDy = Math.max(0, Math.min(44, e.clientY - dragStartY));
    cord.style.height = (54 + dragDy) + "px";
    knob.style.transform = "translateY(" + dragDy + "px)";
  });
  function endPull(){
    if (dragStartY === null) return;
    var pulled = dragDy;
    dragStartY = null; dragDy = 0;
    pull.classList.add("spring");
    cord.style.height = "54px";
    knob.style.transform = "translateY(0)";
    if (pulled < 6 || pulled >= 18) setLamp(!lampOn);  /* click or real pull */
  }
  knob.addEventListener("pointerup", endPull);
  knob.addEventListener("pointercancel", endPull);
  knob.addEventListener("click", function(e){
    if (e.detail === 0) setLamp(!lampOn);   /* keyboard Enter / Space */
  });

  /* ---------- colour dots ---------- */
  var dots = document.querySelectorAll(".dot");
  dots.forEach(function(dot){
    dot.addEventListener("click", function(){
      root.style.setProperty("--accent",   dot.dataset.accent);
      root.style.setProperty("--accent-2", dot.dataset.accent2);
      root.style.setProperty("--accent-rgb", dot.dataset.rgb);
      dots.forEach(function(d){ d.setAttribute("aria-checked", String(d === dot)); });
    });
  });

  /* ---------- sound toggle ---------- */
  var soundBtn = document.getElementById("soundBtn");
  soundBtn.addEventListener("click", function(){
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.setAttribute("aria-label", soundOn ? "Lamp sound on" : "Lamp sound off");
    document.getElementById("icoSoundOn").hidden = !soundOn;
    document.getElementById("icoSoundOff").hidden = soundOn;
    if (soundOn) playClick();
  });

  /* ---------- Sign In / Sign Up tabs ---------- */
  var tabIn = document.getElementById("tabIn");
  var tabUp = document.getElementById("tabUp");
  var title = document.getElementById("cardTitle");
  var sub   = document.getElementById("cardSub");
  var submitBtn = document.getElementById("submitBtn");
  function setMode(next){
    mode = next;
    var up = mode === "up";
    tabIn.setAttribute("aria-selected", String(!up));
    tabUp.setAttribute("aria-selected", String(up));
    var nameField = document.getElementById("nameField");
    if (up){
      nameField.hidden = false;
      requestAnimationFrame(function(){ card.classList.add("signup"); });
    }else{
      card.classList.remove("signup");
      setTimeout(function(){ if (mode === "in") nameField.hidden = true; }, 420);
    }
    title.textContent = up ? "Create account" : "Welcome";
    sub.textContent   = up ? "Sign up to get started"
                           : "Sign in to continue to your account";
    submitBtn.innerHTML = up ? "Create Account&nbsp;&rarr;" : "Sign In&nbsp;&rarr;";
    document.getElementById("pass").autocomplete = up ? "new-password" : "current-password";
    showMsg("", "");
  }
  tabIn.addEventListener("click", function(){ setMode("in"); });
  tabUp.addEventListener("click", function(){ setMode("up"); });

  /* ---------- password visibility ---------- */
  var pass = document.getElementById("pass");
  var eyeBtn = document.getElementById("eyeBtn");
  eyeBtn.addEventListener("click", function(){
    var show = pass.type === "password";
    pass.type = show ? "text" : "password";
    eyeBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    document.getElementById("icoEye").hidden = show;
    document.getElementById("icoEyeOff").hidden = !show;
    pass.focus();
  });

  /* ---------- messages + validation (demo only, nothing is sent) ---------- */
  function showMsg(text, kind){
    msg.textContent = text;
    msg.className = "msg" + (kind ? " " + kind : "");
  }
  document.getElementById("authForm").addEventListener("submit", function(e){
    e.preventDefault();
    var name = document.getElementById("name").value.trim();
    var user = document.getElementById("user").value.trim();
    var pw = pass.value;
    var error = "";
    if (mode === "up" && name.length < 2)      error = "Please enter your full name.";
    else if (user.length < 3)                  error = "Please enter your username or email.";
    else if (user.indexOf("@") > -1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user))
                                               error = "That email address doesn't look right.";
    else if (pw.length < 6)                    error = "Password must be at least 6 characters.";
    if (error){
      showMsg(error, "error");
      card.classList.remove("shake"); void card.offsetWidth;
      card.classList.add("shake");
      return;
    }
    showMsg(mode === "up"
      ? "Account ready, " + name.split(" ")[0] + "! (Demo — nothing was sent anywhere.)"
      : "Welcome back! (Demo — nothing was sent anywhere.)", "ok");
  });

  document.getElementById("forgot").addEventListener("click", function(e){
    e.preventDefault();
    showMsg("Enter your email above and we'll send a reset link. (Demo)", "info");
    document.getElementById("user").focus();
  });
  document.querySelectorAll(".social button").forEach(function(btn){
    btn.addEventListener("click", function(){
      showMsg(btn.dataset.provider + " sign-in is a demo button in this component.", "info");
    });
  });
})();
