document.addEventListener("DOMContentLoaded", () => {
    const quotes = [
      "Discipline beats motivation every day.",
      "Stay focused — future you is watching.",
      "Every deep work session buys your freedom.",
      "If you want to shine like a sun, first burn like a sun.",
      "Your dream life won't build itself.",
      "Focus is your new flex.",
      "Code now, chill later.",
      "Each minute you focus, you're investing in your best version."
    ];
  
    const quoteEle = document.getElementById("quote");
    const minutesEle = document.getElementById("minutes");
    const secondsEle = document.getElementById("seconds");
    const startEle = document.getElementById("startBtn");
    const pauseEle = document.getElementById("pauseBtn");
    const resetEle = document.getElementById("resetBtn");
    const sessionEle = document.getElementById("sessionCount");
    const totalFocusTimeEle = document.getElementById("totalFocusTime");
    const statusText = document.getElementById("statusText");
    const dingEle = document.getElementById("dingSound");
    const timerDiv = document.getElementById("timer");
  
    let timer;
    let totalSeconds = 25 * 60;
    let remainingSeconds = totalSeconds;
    let isRunning = false;
    let isBreak = false;
    let weeklyChart;
  
    updateQuote();
    updateTimerDisplay();
    loadStats();
    renderChart();
  
    function updateQuote(){
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      quoteEle.textContent = randomQuote;
    }
  
    function updateTimerDisplay(){
      const mins = Math.floor(remainingSeconds / 60);
      const secs = remainingSeconds % 60;
      minutesEle.textContent = String(mins).padStart(2, "0");
      secondsEle.textContent = String(secs).padStart(2, "0");
    }
  
    function startTimer(){
      if (isRunning) return;
      isRunning = true;
      timerDiv.classList.add("running");
  
      timer = setInterval(() => {
        if(remainingSeconds > 0){
          remainingSeconds--;
          updateTimerDisplay();
        }else{
          clearInterval(timer);
          isRunning = false;
          timerDiv.classList.remove("running");
          dingEle.volume = 0.4;
          dingEle.play();
  
          if (!isBreak) completeFocusSession();
          else finishBreak();
        }
      }, 1000);
    }
  
    function pauseTimer(){
      clearInterval(timer);
      isRunning = false;
      timerDiv.classList.remove("running");
    }
  
    function resetTimer(){
      clearInterval(timer);
      remainingSeconds = isBreak ? 5 * 60 : 25 * 60;
      isRunning = false;
      timerDiv.classList.remove("running");
      updateTimerDisplay();
    }
  
    function completeFocusSession(){
      alert("Focus session complete! Time for a 5-min break.");
      saveSession();
      loadStats();
      setTimeout(() => startBreak(), 1000);
    }
  
    function startBreak(){
      isBreak = true;
      statusText.textContent = "Break Mode On!";
      remainingSeconds = 5 * 60;
      updateTimerDisplay();
      startTimer();
    }
  
    function finishBreak(){
      isBreak = false;
      statusText.textContent = "Focus Mode";
      alert("Break over! Ready for your next focused session?");
      remainingSeconds = 25 * 60;
      updateTimerDisplay();
    }
  
    function saveSession(){
      const stats = JSON.parse(localStorage.getItem("focusStats")) || {
        sessions: 0,
        totalMinutes: 0,
        daily: {}
      };
      const today = new Date().toLocaleDateString("en-CA");
      stats.sessions += 1;
      stats.totalMinutes += 25;
      stats.daily[today] = (stats.daily[today] || 0) + 25;
      localStorage.setItem("focusStats", JSON.stringify(stats));
    }
  
    function loadStats(){
      const stats = JSON.parse(localStorage.getItem("focusStats")) || {
        sessions: 0,
        totalMinutes: 0,
        daily: {}
      };
      sessionEle.textContent = `Sessions Completed: ${stats.sessions}`;
      totalFocusTimeEle.textContent = `Total Focus Time: ${stats.totalMinutes} min`;
      updateChart();
    }
  
    function getWeeklyData(){
      const stats = JSON.parse(localStorage.getItem("focusStats")) || { daily: {} };
      const days = [];
      const minutes = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString("en-CA");
        days.push(d.toLocaleDateString("en-US", { weekday: "short" }));
        minutes.push(stats.daily[key] || 0);
      }
      return { days, minutes };
    }
  
    function renderChart(){
      const canvas = document.getElementById("weeklyChart");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const data = getWeeklyData();
      weeklyChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: data.days,
          datasets: [{
            label: "Focus Minutes",
            data: data.minutes,
            backgroundColor: "#58a6ff"
          }]
        },
        options: {
          scales: { y: { beginAtZero: true } },
          plugins: { legend: { display: false } }
        }
      });
    }
  
    function updateChart(){
      if (!weeklyChart) return;
      const data = getWeeklyData();
      weeklyChart.data.labels = data.days;
      weeklyChart.data.datasets[0].data = data.minutes;
      weeklyChart.update();
    }
  
    startEle.addEventListener("click", startTimer);
    pauseEle.addEventListener("click", pauseTimer);
    resetEle.addEventListener("click", resetTimer);
  });
  