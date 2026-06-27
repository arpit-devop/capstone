/**
 * Medipot — Seed Script (50 persons)
 * Run: node src/data/seed.js
 */

import http from "http";

const HOST = "localhost";
const PORT = 5000;

// ─── 50 persons ─────────────────────────────────────────────────────────────
const USERS = [
  { name:"Arjun Sharma",      email:"arjun.sharma@medipot.dev",      password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Priya Mehta",       email:"priya.mehta@medipot.dev",       password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Rahul Gupta",       email:"rahul.gupta@medipot.dev",       password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Sunita Patel",      email:"sunita.patel@medipot.dev",      password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Vikram Nair",       email:"vikram.nair@medipot.dev",       password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Anjali Singh",      email:"anjali.singh@medipot.dev",      password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Deepak Kumar",      email:"deepak.kumar@medipot.dev",      password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Meera Joshi",       email:"meera.joshi@medipot.dev",       password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Suresh Reddy",      email:"suresh.reddy@medipot.dev",      password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Kavitha Iyer",      email:"kavitha.iyer@medipot.dev",      password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Manoj Tiwari",      email:"manoj.tiwari@medipot.dev",      password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Rekha Verma",       email:"rekha.verma@medipot.dev",       password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Sanjay Mishra",     email:"sanjay.mishra@medipot.dev",     password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Lalitha Nambiar",   email:"lalitha.nambiar@medipot.dev",   password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Arun Pillai",       email:"arun.pillai@medipot.dev",       password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Geeta Bhatt",       email:"geeta.bhatt@medipot.dev",       password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Ravi Shankar",      email:"ravi.shankar@medipot.dev",      password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Usha Pandey",       email:"usha.pandey@medipot.dev",       password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Harish Chand",      email:"harish.chand@medipot.dev",      password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Padma Krishnan",    email:"padma.krishnan@medipot.dev",    password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Nikhil Desai",      email:"nikhil.desai@medipot.dev",      password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Swati Rathore",     email:"swati.rathore@medipot.dev",     password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Balaji Venkatesan", email:"balaji.v@medipot.dev",          password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Ananya Mukherjee",  email:"ananya.mukherjee@medipot.dev",  password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Prakash Rao",       email:"prakash.rao@medipot.dev",       password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Shobha Nair",       email:"shobha.nair@medipot.dev",       password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Vinod Agarwal",     email:"vinod.agarwal@medipot.dev",     password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Nandini Bose",      email:"nandini.bose@medipot.dev",      password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Gopal Das",         email:"gopal.das@medipot.dev",         password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Sarika Jain",       email:"sarika.jain@medipot.dev",       password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Krishnamurthy S",   email:"krishnamurthy@medipot.dev",     password:"Pass@1234", role:"patient", condition:"diabetes"     },
  { name:"Deepa Menon",       email:"deepa.menon@medipot.dev",       password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Ramesh Babu",       email:"ramesh.babu@medipot.dev",       password:"Pass@1234", role:"patient", condition:"cardiac"      },
  { name:"Pooja Chawla",      email:"pooja.chawla@medipot.dev",      password:"Pass@1234", role:"patient", condition:"normal"       },
  { name:"Ashok Bhalerao",    email:"ashok.bhalerao@medipot.dev",    password:"Pass@1234", role:"patient", condition:"hypertension" },
  { name:"Kavya Sharma",      email:"kavya.sharma@medipot.dev",      password:"Pass@1234", role:"family",  condition:null },
  { name:"Rohit Mehta",       email:"rohit.mehta@medipot.dev",       password:"Pass@1234", role:"family",  condition:null },
  { name:"Sneha Gupta",       email:"sneha.gupta@medipot.dev",       password:"Pass@1234", role:"family",  condition:null },
  { name:"Aditya Patel",      email:"aditya.patel@medipot.dev",      password:"Pass@1234", role:"family",  condition:null },
  { name:"Meghna Nair",       email:"meghna.nair@medipot.dev",       password:"Pass@1234", role:"family",  condition:null },
  { name:"Chirag Singh",      email:"chirag.singh@medipot.dev",      password:"Pass@1234", role:"family",  condition:null },
  { name:"Tanvi Kumar",       email:"tanvi.kumar@medipot.dev",       password:"Pass@1234", role:"family",  condition:null },
  { name:"Sameer Joshi",      email:"sameer.joshi@medipot.dev",      password:"Pass@1234", role:"family",  condition:null },
  { name:"Ritu Reddy",        email:"ritu.reddy@medipot.dev",        password:"Pass@1234", role:"family",  condition:null },
  { name:"Karan Iyer",        email:"karan.iyer@medipot.dev",        password:"Pass@1234", role:"family",  condition:null },
  { name:"Divya Tiwari",      email:"divya.tiwari@medipot.dev",      password:"Pass@1234", role:"family",  condition:null },
  { name:"Aman Verma",        email:"aman.verma@medipot.dev",        password:"Pass@1234", role:"family",  condition:null },
  { name:"Shalini Mishra",    email:"shalini.mishra@medipot.dev",    password:"Pass@1234", role:"family",  condition:null },
  { name:"Varun Nambiar",     email:"varun.nambiar@medipot.dev",     password:"Pass@1234", role:"family",  condition:null },
  { name:"Ishita Pillai",     email:"ishita.pillai@medipot.dev",     password:"Pass@1234", role:"family",  condition:null },
];

const BASELINES = {
  normal:       { hrBase:72,  hrVar:4,  tempBase:98.4, tempVar:0.3 },
  hypertension: { hrBase:90,  hrVar:8,  tempBase:98.7, tempVar:0.3 },
  diabetes:     { hrBase:78,  hrVar:6,  tempBase:99.1, tempVar:0.5 },
  cardiac:      { hrBase:102, hrVar:12, tempBase:98.9, tempVar:0.6 },
};

const ALERTS = {
  normal:       [["normal","Daily Report Ready","Your daily health summary is now available."],
                 ["normal","Device Synced","Medipot device successfully synced latest readings."]],
  hypertension: [["warning","Elevated Heart Rate","Heart rate reached 98 BPM. Monitor closely."],
                 ["critical","Heart Rate Spike","Heart rate exceeded 115 BPM. Attention needed."],
                 ["warning","High BP Indicator","Elevated resting heart rate detected."]],
  diabetes:     [["warning","Elevated Temperature","Body temperature reached 99.8°F."],
                 ["warning","HR Variability","HRV could relate to blood glucose fluctuation."],
                 ["normal","Vitals Stable","Readings within normal ranges for past 6 hours."]],
  cardiac:      [["critical","Abnormal Heart Rate","HR exceeded 120 BPM. Contacts notified."],
                 ["warning","Irregular Rhythm","Irregular HR pattern over last 10 minutes."],
                 ["critical","High Temp + HR","Temp 101°F with HR 118 BPM. Seek help now."],
                 ["warning","Prolonged Elevation","HR above 100 BPM for over 20 minutes."]],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function rand(base, v) { return Math.round(base + (Math.random()*2-1)*v); }
function hrStatus(v)   { return v<50||v>120?"critical":v<60||v>100?"warning":"normal"; }
function tmpStatus(v)  { return v<95||v>103?"critical":v<96.8||v>99.5?"warning":"normal"; }

function vitalsFor(condition, count=24) {
  const b = BASELINES[condition] || BASELINES.normal;
  return Array.from({length:count}, (_,i) => {
    const hr  = rand(b.hrBase,   b.hrVar);
    const tmp = rand(b.tempBase, b.tempVar);
    return {
      heartRate:   hr,
      temperature: tmp,
      deviceId: "esp32-seed-001",
      timestamp: new Date(Date.now()-(count-i)*3600000).toISOString(),
    };
  });
}

function alertsFor(condition, count=3) {
  const list = ALERTS[condition] || ALERTS.normal;
  return Array.from({length:count}, (_,i) => {
    const [type,title,message] = list[i % list.length];
    return { type, title, message };
  });
}

// ─── HTTP helper ─────────────────────────────────────────────────────────────
function post(path, body) {
  return new Promise((resolve) => {
    const data = JSON.stringify(body);
    const req = http.request(
      { host:HOST, port:PORT, path:`/api${path}`, method:"POST",
        headers:{"Content-Type":"application/json","Content-Length":Buffer.byteLength(data)} },
      (res) => {
        let raw = "";
        res.on("data", c => raw += c);
        res.on("end", () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
          catch { resolve({ status: res.statusCode, body: raw }); }
        });
      }
    );
    req.on("error", (e) => resolve({ status: 0, body: e.message }));
    req.write(data);
    req.end();
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r,ms)); }

// ─── Main ─────────────────────────────────────────────────────────────────────
async function seed() {
  console.log("🌱 Medipot Seeder — 50 persons\n");
  let ok=0, skip=0, vitals=0, alts=0;

  for (const [i, u] of USERS.entries()) {
    const label = `[${String(i+1).padStart(2,"0")}/50] ${u.name.padEnd(24)}`;
    const reg = await post("/auth/register", { name:u.name, email:u.email, password:u.password, role:u.role });

    if (reg.status === 409) {
      let line = `${label} ⚠️  already exists`;
      if (u.role === "patient") {
        const vData = vitalsFor(u.condition, 24);
        for (const v of vData) {
          const r = await post("/health/vitals", v);
          if (r.status === 201) vitals++;
        }
        const aData = alertsFor(u.condition, 3);
        for (const a of aData) {
          const r = await post("/alerts", a);
          if (r.status === 201) alts++;
        }
        line += ` | vitals:${vData.length} alerts:${aData.length} (re-seeded)`;
      }
      console.log(line);
      skip++;
    } else if (reg.status === 201) {
      let line = `${label} ✅ registered`;
      const userId = reg.body.user.id; // Get the MongoDB _id

      if (u.role === "patient") {
        const vData = vitalsFor(u.condition, 24);
        for (const v of vData) {
          const r = await post("/health/vitals", { ...v, userId });
          if (r.status === 201) vitals++;
        }
        const aData = alertsFor(u.condition, 3);
        for (const a of aData) {
          const r = await post("/alerts", { ...a, userId });
          if (r.status === 201) alts++;
        }
        line += ` | vitals:${vData.length} alerts:${aData.length}`;
      }
      console.log(line);
      ok++;
    } else {
      console.log(`${label} ❌ ${reg.status} — ${JSON.stringify(reg.body)}`);
    }
    await sleep(25);
  }

  console.log("\n──────────────────────────────────────");
  console.log(`✅ Registered    : ${ok}`);
  console.log(`⚠️  Already existed: ${skip}`);
  console.log(`❤️  Vitals posted : ${vitals}`);
  console.log(`🔔 Alerts posted  : ${alts}`);
  console.log("──────────────────────────────────────");
  console.log("🌱 Done!\n");
}

seed().catch(e => { console.error("Fatal:", e.message); process.exit(1); });
