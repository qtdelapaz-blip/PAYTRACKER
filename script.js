let workEntries = JSON.parse(localStorage.getItem("workEntries")) || [];

const hourlyRate = 100;
const riceAllowance = 2000;
const complexityAllowance = 2500;
const allowancePerHour = (riceAllowance + complexityAllowance) / 30 / 8;

const sssRate = 0.045;
const philhealthRate = 0.025;
const pagibigRate = 0.02;
const taxRate = 0.10;

const salaryLoanPerCutoff = 19000 / 12 / 2;
const calamityLoanPerCutoff = 19000 / 12 / 2;

const RESET_PIN = "3699";

function showSection(id){
    document.querySelectorAll(".section").forEach(sec=>sec.style.display="none");
    document.getElementById(id).style.display="block";
}

function timeToMinutes(time){
    const [h,m] = time.split(":").map(Number);
    return h*60 + m;
}

function computeHours(inTime,outTime){
    let start = timeToMinutes(inTime);
    let end = timeToMinutes(outTime);
    let diff = end - start;
    if(diff < 0) diff += 1440;
    diff -= 60;
    return diff < 0 ? 0 : diff / 60;
}

function calculatePay(hours, holiday){
    let base = hourlyRate * hours;
    if(holiday === "30") base *= 1.3;
    if(holiday === "double") base *= 2;
    let allowance = allowancePerHour * hours;
    let overtime = hours > 8 ? hours - 8 : 0;
    let overtimePay = overtime * hourlyRate * 1.1;
    return base + allowance + overtimePay;
}

function addEntry(){
    const dateInput = document.getElementById("date");
    const date = dateInput.value;
    const timeIn = document.getElementById("timeIn").value;
    const timeOut = document.getElementById("timeOut").value;
    const holiday = document.getElementById("holidayType").value;

    if(!date || !timeIn || !timeOut){
        alert("Please fill all fields.");
        return;
    }

    const today = new Date(); today.setHours(0,0,0,0);
    const selectedDate = new Date(date); selectedDate.setHours(0,0,0,0);
    if(selectedDate > today){
        alert("Future dates are not allowed.");
        dateInput.focus(); 
        return;
    }

    if(workEntries.some(e => e.date === date)){
        alert("Date already exists.");
        dateInput.focus();
        return;
    }

    const hours = computeHours(timeIn,timeOut);
    const overtime = hours > 8 ? hours - 8 : 0;
    const pay = calculatePay(hours, holiday);

    workEntries.push({date,timeIn,timeOut,holiday,hours,overtime,pay});
    saveData();
    renderTable();
    dateInput.value = "";
}

function saveData(){
    localStorage.setItem("workEntries", JSON.stringify(workEntries));
}

function renderTable(){
    const tbody = document.querySelector("#workLogTable tbody");
    tbody.innerHTML = "";

    const start = document.getElementById("summaryFilterStart").value;
    const end = document.getElementById("summaryFilterEnd").value;

    let filtered = workEntries;

    if(start && end) filtered = workEntries.filter(e => e.date >= start && e.date <= end);
    else if(start) filtered = workEntries.filter(e => e.date >= start);
    else if(end) filtered = workEntries.filter(e => e.date <= end);

    filtered = filtered.slice(-14);

    let totalH = 0, totalOT = 0, totalP = 0;

    filtered.forEach((e,i) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${e.date}</td>
            <td>${e.timeIn}</td>
            <td>${e.timeOut}</td>
            <td>${e.hours.toFixed(2)}</td>
            <td>${e.overtime.toFixed(2)}</td>
            <td>${e.holiday}</td>
            <td>₱${e.pay.toFixed(2)}</td>
            <td><button onclick="deleteEntry(${i})">❌</button></td>
        `;
        tbody.appendChild(row);
        totalH += e.hours;
        totalOT += e.overtime;
        totalP += e.pay;
    });

    document.getElementById("sumHours").textContent = totalH.toFixed(2);
    document.getElementById("sumOvertime").textContent = totalOT.toFixed(2);
    document.getElementById("sumPay").textContent = "₱" + totalP.toFixed(2);
}

function deleteEntry(i){
    if(confirm("Delete entry?")){
        workEntries.splice(i,1);
        saveData();
        renderTable();
    }
}

function generatePayslip(){
    const start = document.getElementById("cutoffStart").value;
    const end = document.getElementById("cutoffEnd").value;

    if(!start || !end){
        alert("Select cutoff dates.");
        return;
    }

    const records = workEntries.filter(e => e.date >= start && e.date <= end);
    let gross = 0;
    records.forEach(e => gross += e.pay);

    const sss = gross * sssRate;
    const philhealth = gross * philhealthRate;
    const pagibig = gross * pagibigRate;
    const tax = gross * taxRate;

    const net = gross - (sss + philhealth + pagibig + tax + salaryLoanPerCutoff + calamityLoanPerCutoff);

    document.getElementById("payslipResult").innerHTML = `
        <b>Gross Pay:</b> ₱${gross.toFixed(2)}
        <b>Deductions</b>
        <span class="deduction">SSS: ₱${sss.toFixed(2)}</span>
        <span class="deduction">PhilHealth: ₱${philhealth.toFixed(2)}</span>
        <span class="deduction">Pag-IBIG: ₱${pagibig.toFixed(2)}</span>
        <span class="deduction">Tax: ₱${tax.toFixed(2)}</span>
        <span class="deduction">Salary Loan: ₱${salaryLoanPerCutoff.toFixed(2)}</span>
        <span class="deduction">Calamity Loan: ₱${calamityLoanPerCutoff.toFixed(2)}</span>
        <b>Net Pay:</b> ₱${net.toFixed(2)}
    `;
}

function openResetModal(){ document.getElementById("resetModal").style.display = "flex"; }
function closeResetModal(){ 
    document.getElementById("resetModal").style.display = "none";
    document.getElementById("resetInput").value = "";
}
function confirmReset(){
    const pin = document.getElementById("resetInput").value;
    if(pin !== RESET_PIN){ alert("Incorrect PIN"); return; }
    localStorage.removeItem("workEntries");
    workEntries = [];
    renderTable();
    document.getElementById("sumHours").textContent = "0";
    document.getElementById("sumOvertime").textContent = "0";
    document.getElementById("sumPay").textContent = "₱0.00";
    document.getElementById("payslipResult").innerHTML = "";
    closeResetModal();
    alert("All payroll data deleted");
}

document.getElementById("date").max = new Date().toISOString().split("T")[0];

renderTable();
showSection("inputSection");