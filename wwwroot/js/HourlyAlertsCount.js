let hourlyChart = null;

$(document).ready(function () {
    let today = new Date().toISOString().split('T')[0];
    $('#dateCME').val(today);
    loadTable();
});

// New Button
$("#Show").click(function () {
    window.location.href = "/HourlyAlertsCount/HourlyAlertsCount?t=" + new Date().getTime();
});

// Load Table
function loadTable() {
    $.ajax({
        url: '/HourlyAlertsCount/GetHourlyAlertsCount?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },
        data: {
            StartDate: $("#dateCME").val()
        },
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
        },
        success: function (response) {

            if (!response || response.length === 0) {
                return;
            }
            renderBarChart(response);
        },
        error: function () {
            alert("Error loading data");
        },
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// function renderBarChart(data) {

// 	Convert hour to 12-hour AM/PM label
// 	const formatHour = (hour) => {
// 		const suffix = hour >= 12 ? 'PM' : 'AM';
// 		const h = hour % 12 || 12;
// 		return `${h} ${suffix}`;
// 	};

// 	Extract labels and values
// 	const labels = data.map(item => formatHour(item.hourofday));
// 	const counts = data.map(item => item.alertcount);

// 	Create bar colors based on shifts
// 	const colors = data.map(item => {
// 		const h = item.hourofday;

// 		Shift 1: 7 AM - 2 PM
// 		if (h >= 7 && h < 14) {
// 			return '#0fdafe';   blue
// 		}

// 		Shift 2: 2 PM - 10 PM
// 		if (h >= 14 && h < 22) {
// 			return '#ff5b4d';   red
// 		}

// 		Shift 3: 10 PM - 7 AM
// 		return '#61b765';       green
// 	});

// 	const ctx = document.getElementById('myBarChart').getContext('2d');

// 	$('#myBarChart').show();

// 	if (hourlyChart !== null) {
// 		hourlyChart.destroy();
// 	}

// 	hourlyChart = new Chart(ctx, {
// 		type: 'bar',
// 		data: {
// 			labels: labels,
// 			datasets: [{
// 				label: 'Hourly Alerts',
// 				data: counts,
// 				backgroundColor: colors,
// 				borderRadius: 5,
// 				barThickness: 20
// 			}]
// 		},
// 		options: {
// 			responsive: true,
// 			plugins: {
// 				legend: {
// 					display: true,
// 					labels: {
// 						generateLabels: function () {
// 							return [
// 								{ text: 'Shift 1 (7AM–2PM)', fillStyle: '#0fdafe', color: '#9ca3af' },
// 								{ text: 'Shift 2 (2PM–10PM)', fillStyle: '#ff5b4d', color: '#9ca3af' },
// 								{ text: 'Shift 3 (10PM–7AM)', fillStyle: '#61b765', color: '#9ca3af' }
// 							];
// 						}
// 					}
// 				},
// 				tooltip: { enabled: true }
// 			},
// 			scales: {
// 				x: {
// 					title: { display: true, text: 'Hour' }
// 				},
// 				y: {
// 					beginAtZero: true,
// 					title: { display: true, text: 'Alert Count' }
// 				}
// 			}
// 		}
// 	});
// }

function renderBarChart(data) {

    // ============================================================
    // CONVERT HOUR TO 12-HOUR AM/PM LABEL
    // ============================================================
    const formatHour = (hour) => {
        const suffix = hour >= 12 ? 'PM' : 'AM';
        const h = hour % 12 || 12;
        return `${h} ${suffix}`;
    };

    // ============================================================
    // EXTRACT LABELS AND VALUES
    // ============================================================
    const labels = data.map(item => formatHour(item.hourofday));
    const counts = data.map(item => item.alertcount);

    // ============================================================
    // CREATE BAR COLORS BASED ON SHIFTS
    // ============================================================
    const colors = data.map(item => {

        const h = item.hourofday;

        // Shift 1: 7 AM - 2 PM
        if (h >= 7 && h < 14) {
            return '#0fdafe';
        }

        // Shift 2: 2 PM - 10 PM
        if (h >= 14 && h < 22) {
            return '#ff5b4d';
        }

        // Shift 3: 10 PM - 7 AM
        return '#61b765';
    });

    // ============================================================
    // GET CANVAS
    // ============================================================
    const canvas = document.getElementById('myBarChart');

    if (!canvas) {
        console.error('Canvas #myBarChart not found.');
        return;
    }

    const ctx = canvas.getContext('2d');

    // ============================================================
    // SHOW CHART
    // ============================================================
    $('#myBarChart').show();

    // ============================================================
    // DESTROY PREVIOUS CHART
    // ============================================================
    if (hourlyChart !== null) {
        hourlyChart.destroy();
        hourlyChart = null;
    }

    // ============================================================
    // CREATE BAR CHART
    // ============================================================
    hourlyChart = new Chart(ctx, {

        type: 'bar',

        data: {

            labels: labels,

            datasets: [
                {
                    label: 'Hourly Alerts',

                    data: counts,

                    backgroundColor: colors,

                    borderColor: colors,

                    borderWidth: 0,

                    borderRadius: 5,

                    barThickness: 20
                }
            ]
        },

        // ========================================================
        // OPTIONS
        // ========================================================
        options: {

            responsive: true,

            maintainAspectRatio: false,

            // ====================================================
            // PLUGINS
            // ====================================================
            plugins: {

                // ------------------------------------------------
                // LEGEND
                // ------------------------------------------------
                legend: {

                    display: true,

                    labels: {

                        // =================================================
                        // IMPORTANT:
                        // LEGEND TEXT COLOR
                        // =================================================
                        color: '#9ca3af',

                        font: {
                            size: 12
                        },

                        boxWidth: 32,

                        boxHeight: 10,

                        padding: 15,

                        // ------------------------------------------------
                        // CUSTOM LEGEND ITEMS
                        // ------------------------------------------------
                        generateLabels: function (chart) {

                            return [

                                {
                                    text: 'Shift 1 (7AM–2PM)',

                                    fillStyle: '#0fdafe',

                                    strokeStyle: '#0fdafe',

                                    lineWidth: 0,

                                    hidden: false,

                                    fontColor: '#9ca3af'

                                },

                                {
                                    text: 'Shift 2 (2PM–10PM)',

                                    fillStyle: '#ff5b4d',

                                    strokeStyle: '#ff5b4d',

                                    lineWidth: 0,

                                    hidden: false,

                                    fontColor: '#9ca3af'

                                },

                                {
                                    text: 'Shift 3 (10PM–7AM)',

                                    fillStyle: '#61b765',

                                    strokeStyle: '#61b765',

                                    lineWidth: 0,

                                    hidden: false,

                                    fontColor: '#9ca3af'

                                }

                            ];
                        }
                    }
                },

                // ------------------------------------------------
                // TOOLTIP
                // ------------------------------------------------
                tooltip: {

                    enabled: true,

                    titleColor: '#ffffff',

                    bodyColor: '#ffffff',

                    backgroundColor: 'rgba(55, 65, 81, 0.95)',

                    borderColor: 'rgba(255, 255, 255, 0.15)',

                    borderWidth: 1,

                    cornerRadius: 6,

                    padding: 10
                }
            },

            // ====================================================
            // SCALES
            // ====================================================
            scales: {

                // ------------------------------------------------
                // X AXIS
                // ------------------------------------------------
                x: {

                    grid: {
                        color: 'rgba(255, 255, 255, 0.03)'
                    },

                    ticks: {

                        color: '#9ca3af',

                        font: {
                            size: 12
                        }
                    },

                    title: {

                        display: true,

                        text: 'Hour',

                        color: '#9ca3af',

                        font: {
                            size: 13
                        }
                    }
                },

                // ------------------------------------------------
                // Y AXIS
                // ------------------------------------------------
                y: {

                    beginAtZero: true,

                    grid: {
                        color: 'rgba(255, 255, 255, 0.03)'
                    },

                    ticks: {

                        color: '#9ca3af',

                        font: {
                            size: 12
                        }
                    },

                    title: {

                        display: true,

                        text: 'Alert Count',

                        color: '#9ca3af',

                        font: {
                            size: 13
                        }
                    }
                }
            }
        }
    });
}