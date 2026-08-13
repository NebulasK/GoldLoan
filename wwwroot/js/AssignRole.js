let clientChart = null;
let panelChart = null;
let dvrChart = null;
let alertChart = null;
let alertTypeChart = null;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    loadDashboard();
    loadPieCharts();
    loadLineChart();
    loadAlertTypeChart();
    loadDayWiseTable();
    loadBranchOpenCloseTable();
    loadTicketSummaryTable();
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());

    loadDashboard();
    loadPieCharts();
    loadLineChart();
    loadAlertTypeChart();
    loadDayWiseTable();
    loadBranchOpenCloseTable();
    loadTicketSummaryTable();
});

function loadDashboard() {

    $.ajax({
        url:'/Dashboard/GetDashboardData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            $("#totalSites").text(res.totalSites);
            $("#dvrOnline").text(res.dvrOnline);
            $("#dvrOffline").text(res.dvrOffline);
            $("#criticalAlarms").text(res.criticalAlarms);
            $("#branchOpenClose").text(res.branchOpenClose);
        }
    });
}
function loadPieCharts() {

    $.ajax({
        url:'/Dashboard/GetPieCharts',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            // DESTROY OLD CHARTS
            if (panelChart !== null) panelChart.destroy();
            if (dvrChart !== null) dvrChart.destroy();
            if (alertChart !== null) alertChart.destroy();

            // PANEL CHART
            panelChart = new Chart(document.getElementById('panelChart'), {
                type: 'doughnut',
                data: {
                    labels: res.panel.map(x => x.status),
                    datasets: [{
                        data: res.panel.map(x => x.value),
                        backgroundColor: ['#22c55e', '#ef4444']
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#fff'
                            }
                        }
                    }
                }
            });

            // DVR CHART
            dvrChart = new Chart(document.getElementById('dvrChart'), {
                type: 'doughnut',
                data: {
                    labels: res.dvr.map(x => x.status),
                    datasets: [{
                        data: res.dvr.map(x => x.value),
                        backgroundColor: ['#22c55e', '#ef4444']
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#fff'
                            }
                        }
                    }
                }
            });

            // ALERT CHART
            alertChart = new Chart(document.getElementById('alertChart'), {
                type: 'doughnut',
                data: {
                    labels: res.alert.map(x => x.status),
                    datasets: [{
                        data: res.alert.map(x => x.value),
                        backgroundColor: ['#22c55e', '#ef4444']
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#fff'
                            }
                        }
                    }
                }
            });
        }
    });
}

function loadLineChart() {

    $.ajax({
        url:'/Dashboard/GetLineChartData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            const labels = res.map(x => x.daynum);
            const values = res.map(x => x.ticketCount);

            if (clientChart) {
                clientChart.destroy();
            }

            clientChart = new Chart(
                document.getElementById('clientTicketChart'),
                {
                    type: 'line',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Tickets',
                            data: values,
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59,130,246,0.2)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                ticks: {
                                    color: 'white'
                                }
                            },
                            y: {
                                ticks: {
                                    color: 'white'
                                }
                            }
                        },
                        plugins: {
                            legend: {
                                labels: {
                                    color: 'white'
                                }
                            }
                        }
                    }
                }
            );
        }
    });
}

function loadAlertTypeChart() {

    $.ajax({
        url:'/Dashboard/GetDayWiseAlertChart',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            if (alertTypeChart !== null) {
                alertTypeChart.destroy();
            }

            alertTypeChart = new Chart(
                document.getElementById('alertPieChart'),
                {
                    type: 'doughnut',

                    data: {
                        labels: res.map(x => x.alertType),

                        datasets: [{
                            data: res.map(x => x.alarmCount),

                            backgroundColor: res.map((_, i) =>
                                `hsl(${(i * 360 / res.length)}, 70%, 55%)`
                            ),

                            borderWidth: 1
                        }]
                    },

                    options: {

                        maintainAspectRatio: false,

                        cutout: '65%',

                        plugins: {

                            // HIDE LEGEND
                            legend: {
                                display: false
                            },

                            tooltip: {
                                callbacks: {
                                    label: function (context) {

                                        return context.label +
                                            ' : ' +
                                            context.parsed;

                                    }
                                }
                            }
                        }
                    }
                }
            );
        }
    });
}

function loadDayWiseTable() {

    $.ajax({
        url:'/Dashboard/GetDayWiseTableData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: { clientCode: $("#clientDropdown").val() },
        success: function (response) {

            let tbody = $("#branchTicketTableBody");
            tbody.empty();

            $.each(response, function (i, item) {

                tbody.append(`<tr>
                                    
                                    <td>
                                        <a href="/Dashboard/BranchwiseCountDetails?t=${new Date().getTime()}" onclick="setDvrIp('${item.dvrIp}')" style="color: white !important;"> ${item.location} </a>
                                    </td>

                                    <td>
                                        <span style="
                                            display:inline-block;
                                            padding:4px 10px;
                                            border-radius:8px;
                                            background: rgba(34,197,94,0.12);
                                            border: 1px solid rgba(34,197,94,0.35);
                                            color: #ffffff;
                                            font-weight:600;
                                            font-size:13px;
                                            box-shadow: 0 0 10px rgba(34,197,94,0.25);
                                            text-shadow: 0 1px 2px rgba(0,0,0,0.4);
                                        ">
                                            ${item.closed}
                                        </span>
                                    </td>

                                    <td>
                                        <span style="
                                            display:inline-block;
                                            padding:4px 10px;
                                            border-radius:8px;
                                            background: rgba(239,68,68,0.12);
                                            border: 1px solid rgba(239,68,68,0.35);
                                            color: #ffffff;
                                            font-weight:600;
                                            font-size:13px;
                                            box-shadow: 0 0 10px rgba(239,68,68,0.25);
                                            text-shadow: 0 1px 2px rgba(0,0,0,0.4);
                                        ">
                                            ${item.active}
                                        </span>
                                    </td>

                                </tr> `);
            });
        },
        error: function () {
            console.log("Error loading table data");
        }
    });
}

function setDvrIp(dvrIp) {
    sessionStorage.setItem('BranchWiseDvrIp', dvrIp);
}

function loadBranchOpenCloseTable() {
    console.log($("#clientDropdown").val());
    $.ajax({
        url: DNAME + '/Dashboard/GetBranchOpenCloseData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: { clientCode: $("#clientDropdown").val() },
        success: function (response) {

            let tbody = $("#branchOpenCloseTableBody");
            tbody.empty();

            $.each(response, function (i, item) {

                tbody.append(`<tr>
                                    <td style="color:#e5e7eb;">
                                        ${item.location}
                                    </td>

                                    <td>
                                        <span style="
                                            display:inline-block;
                                            padding:4px 10px;
                                            border-radius:8px;
                                            background: rgba(34,197,94,0.12);
                                            border: 1px solid rgba(34,197,94,0.35);
                                            color: #ffffff;
                                            font-weight:600;
                                            font-size:13px;
                                            box-shadow: 0 0 10px rgba(34,197,94,0.25);
                                            text-shadow: 0 1px 2px rgba(0,0,0,0.4);
                                        ">
                                            ${item.branchOpen}
                                        </span>
                                    </td>

                                    <td>
                                        <span style="
                                            display:inline-block;
                                            padding:4px 10px;
                                            border-radius:8px;
                                            background: rgba(239,68,68,0.12);
                                            border: 1px solid rgba(239,68,68,0.35);
                                            color: #ffffff;
                                            font-weight:600;
                                            font-size:13px;
                                            box-shadow: 0 0 10px rgba(239,68,68,0.25);
                                            text-shadow: 0 1px 2px rgba(0,0,0,0.4);
                                        ">
                                            ${item.branchClose}
                                        </span>
                                    </td>

                                </tr>`);
            });
        },
        error: function () {
            console.log("Error loading table data");
        }
    });
}

function loadTicketSummaryTable() {

    $.ajax({
        url:'/Dashboard/GetTicketSummaryData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: { clientCode: $("#clientDropdown").val() },

        success: function (response) {

            let active = parseInt(response.activecount || 0);
            let closed = parseInt(response.closecount || 0);
            let total = active + closed;

            let activePercent = total > 0 ? (active / total) * 100 : 0;
            let closedPercent = total > 0 ? (closed / total) * 100 : 0;

            animateCount("#activeCount", active);
            animateCount("#closedCount", closed);

            $(".progress-active").css("width", activePercent + "%");
            $(".progress-closed").css("width", closedPercent + "%");
        },

        error: function () {
            console.log("Error loading ticket summary");
        }
    });
}

function animateCount(selector, target) {

    let el = $(selector);
    let start = 0;
    let duration = 800;
    let stepTime = 20;
    let steps = duration / stepTime;
    let increment = target / steps;

    let counter = setInterval(() => {

        start += increment;

        if (start >= target) {
            start = target;
            clearInterval(counter);
        }

        el.text(Math.floor(start));

    }, stepTime);
}

$("#dvrOnlineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = DNAME + "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});

$("#dvrOfflineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = DNAME + "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});

$("#criticalAlarmMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());

    window.location.href = DNAME + "/Dashboard/CriticalAlarmsMoreInfo?t=" + new Date().getTime();

});

$("#BranchOpenCloseMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());

    window.location.href = DNAME + "/Dashboard/BranchOpenCloseMoreInfo?t=" + new Date().getTime();

});

