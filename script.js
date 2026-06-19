// ====== Simple configurable area ======
const emojiMap = { "Positive":"✅", "Negative":"❌", "Neutral":"😐" };
const colors = ["#2ecc71","#e74c3c","#95a5a6"]; // positive, negative, neutral

// ====== small helper elements ======
const reviewForm = document.getElementById("reviewForm");
const reviewInput = document.getElementById("reviewInput");
const loading = document.getElementById("loading");
const resultCard = document.getElementById("result");
const reviewText = document.getElementById("reviewText");
const sentimentLabel = document.getElementById("sentimentLabel");
const sentimentEmoji = document.getElementById("sentimentEmoji");
const confidenceElem = document.getElementById("confidence");
const reviewCounter = document.getElementById("reviewCounter");
const darkToggle = document.getElementById("darkModeToggle");
const clearBtn = document.getElementById("clearBtn");

let totalReviews = 0;

// ====== Logo watermark plugin for Chart.js ======
const logoWatermark = {
  id: 'logoWatermark',
  afterDraw(chart) {
    const { ctx, chartArea } = chart;
    const { left, top, width, height } = chartArea;
    const img = new Image();
    img.src = 'assets/logo.png'; // add your logo at this path
    const size = 30;
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.drawImage(img, left + (width/2 - size/2), top + (height/2 - size/2), size, size);
    ctx.restore();
  }
};

// ====== Create charts ======
const pieCtx = document.getElementById("pieChart").getContext("2d");
const barCtx = document.getElementById("barChart").getContext("2d");

const chartLabels = ["Positive","Negative","Neutral"];
const initialData = [0,0,0];

const pieChart = new Chart(pieCtx, {
  type: 'pie',
  data: {
    labels: chartLabels,
    datasets: [{
      data: initialData.slice(),
      backgroundColor: colors
    }]
  },
  options: {
    plugins: {
      legend: { position: 'bottom', labels:{boxWidth:10, padding:8} },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const label = ctx.label || '';
            return `${emojiMap[label] || ''} ${label}: ${ctx.raw}`;
          }
        }
      }
    }
  },
  plugins:[logoWatermark]
});

const barChart = new Chart(barCtx, {
  type: 'bar',
  data: {
    labels: chartLabels,
    datasets: [{
      label: 'Counts',
      data: initialData.slice(),
      backgroundColor: colors
    }]
  },
  options: {
    plugins: {
      tooltip: {
        callbacks: {
          label: (ctx) => `${emojiMap[ctx.label] || ''} ${ctx.label}: ${ctx.raw}`
        }
      }
    },
    scales: { y: { beginAtZero: true, ticks:{stepSize:1} } }
  },
  plugins:[logoWatermark]
});

// ====== Basic rule-based classifier (placeholder) ======
function analyzeSentiment(text){
  // simple token matching - replace with real model in production
  const t = (text||'').toLowerCase();
  const positives = ["love","great","amazing","best","recommend","satisfied","excellent","good"];
  const negatives = ["bad","disappoint","slow","drain","overheat","crack","frustrat","hate","disappointed"];
  let p = 0, n = 0;
  for(const w of positives) if(t.includes(w)) p++;
  for(const w of negatives) if(t.includes(w)) n++;
  let label = "Neutral";
  let conf = 0.5;
  if(p>n){ label="Positive"; conf = Math.min(0.6 + p*0.1, 0.98); }
  else if(n>p){ label="Negative"; conf = Math.min(0.6 + n*0.1, 0.98); }
  else { label="Neutral"; conf = 0.5; }
  return { label, confidence: (conf*100).toFixed(0) }; // percent
}

// ====== UI interactions ======
reviewForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = reviewInput.value.trim();
  if(!text) return;

  // hide result, show loader
  resultCard.classList.add('hidden');
  loading.classList.remove('hidden');

  // simulate async analysis
  setTimeout(()=>{
    const res = analyzeSentiment(text);

    // update counts & charts
    if(res.label === "Positive"){ pieChart.data.datasets[0].data[0]++; barChart.data.datasets[0].data[0]++; }
    else if(res.label === "Negative"){ pieChart.data.datasets[0].data[1]++; barChart.data.datasets[0].data[1]++; }
    else { pieChart.data.datasets[0].data[2]++; barChart.data.datasets[0].data[2]++; }

    pieChart.update();
    barChart.update();

    // update UI fields
    reviewText.textContent = text;
    sentimentLabel.textContent = res.label;
    sentimentEmoji.textContent = emojiMap[res.label] || '';
    confidenceElem.textContent = res.confidence + "%";

    totalReviews++;
    reviewCounter.textContent = totalReviews;

    loading.classList.add('hidden');
    resultCard.classList.remove('hidden');

    // clear input (optional)
    reviewInput.value = '';
  }, 600);
});

clearBtn.addEventListener('click', ()=>{
  reviewInput.value = '';
});

darkToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('dark');
});
