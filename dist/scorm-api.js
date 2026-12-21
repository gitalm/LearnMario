/* SCORM 1.2 adapter for LearnMario. Works in Moodle and safely no-ops outside an LMS. */
(function () {
  function findAPI(win) {
    let current = win, depth = 0;
    while (current && depth < 500) {
      try {
        if (current.API) return current.API;
        if (current.parent === current) break;
        current = current.parent;
      } catch (error) {
        break;
      }
      depth++;
    }
    return null;
  }

  const api = findAPI(window);
  let initialized = false;
  let finished = false;
  const localValues = {};

  function call(name, args, fallback) {
    if (!api || typeof api[name] !== "function") return fallback;
    try { return api[name].apply(api, args || []); }
    catch (error) { return fallback; }
  }

  function initialize() {
    if (!api) return false;
    if (initialized) return true;
    const result = call("LMSInitialize", [""], "false");
    if (result === true || result === "true") {
      initialized = true;
      return true;
    }
    // A navigation from Level 1 to Level 2 reloads the SCO page.
    // SCORM 1.2 reports 101 for a second Initialize in the still-open session.
    const errorCode = call("LMSGetLastError", [], "");
    if (String(errorCode) === "101") {
      initialized = true;
      return true;
    }
    return false;
  }

  function setValue(name, value) {
    localValues[name] = String(value);
    if (!api) return true;
    if (!initialized && !initialize()) return false;
    const result = call("LMSSetValue", [name, String(value)], "false");
    return result === true || result === "true";
  }

  function getValue(name) {
    if (api) {
      if (!initialized && !initialize()) return "";
      return call("LMSGetValue", [name], "") || "";
    }
    return localValues[name] || "";
  }

  function commit() {
    if (!api) return true;
    if (!initialized && !initialize()) return false;
    const result = call("LMSCommit", [""], "false");
    return result === true || result === "true";
  }

  function start() {
    if (!api) return false;
    if (!initialize()) return false;
    const status = getValue("cmi.core.lesson_status");
    if (status !== "passed" && status !== "completed") {
      setValue("cmi.core.lesson_status", "incomplete");
      commit();
    }
    return true;
  }

  function progress(data) {
    if (!api || !start()) return false;
    setValue("cmi.core.lesson_status", "incomplete");
    setValue("cmi.core.exit", "suspend");
    setValue("cmi.suspend_data", JSON.stringify(data || {}));
    return commit();
  }

  function complete(score) {
    if (!api || finished || !start()) return false;
    const finalScore = Math.max(0, Math.round(Number(score) || 0));
    setValue("cmi.core.score.raw", finalScore);
    setValue("cmi.core.score.min", 0);
    setValue("cmi.core.lesson_status", "passed");
    setValue("cmi.core.exit", "normal");
    setValue("cmi.suspend_data", JSON.stringify({
      level1Completed: true,
      level2Completed: true,
      level3Completed: true,
      finalScore: finalScore,
      completionRequirement: "Alle drei Level und den jeweiligen Abschlusstest bestanden"
    }));
    commit();
    const result = call("LMSFinish", [""], "false");
    finished = result === true || result === "true";
    return finished;
  }

  window.LearnMarioSCORM = {
    available: function () { return !!api; },
    initialize: start,
    progress: progress,
    complete: complete,
    getValue: getValue
  };
})();