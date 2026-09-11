let hourlyChart = null;
let DayAndShiftwiseAlertsData = [];
let myGroupedBarChart
$(document).ready(function () {
    const now = new Date();

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    $('#dateCME').val(formatDate(startOfMonth));
    $('#dateCMETo').val(formatDate(now));

    loadTable();
});

// New Button
$("#Show").click(function () {
    loadTable();
});

// Load Table
function loadTable() {
    const canvas = document.getElementById('myGroupedBarChart');
    const ctx = canvas.getContext('2d');

    let myGroupedBarChart = null;

    $.ajax({
        url: '/DateAndShiftWiseAlerts/GetDayAndShiftwiseAlerts?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            StartDate: $('#dateCME').val(),
            EndDate: $('#dateCMETo').val()
        },

        beforeSend: function () {
            $('#pageLoader').css('display', 'flex');
        },

        success: function (response) {

            DayAndShiftwiseAlertsData = response;

            labels = [];
            shift1Data = [];
            shift2Data = [];
            shift3Data = [];

            if (!Array.isArray(response)) {
                console.error('Invalid response:', response);
                return;
            }

            response.forEach(function (item) {

                labels.push(item.date);

                // Example: "1|0|0"
                const counts = (item.shiftcounts || '0|0|0')
                    .split('|')
                    .map(Number);

                shift1Data.push(counts[0] || 0);
                shift2Data.push(counts[1] || 0);
                shift3Data.push(counts[2] || 0);
            });

            $('#myGroupedBarChart').show();

            // IMPORTANT: Destroy existing Chart.js instance
            const existingChart = Chart.getChart(canvas);

            if (existingChart) {
                existingChart.destroy();
            }

            // Also clear our reference
            myGroupedBarChart = null;

            // Create new chart
            myGroupedBarChart = new Chart(ctx, {
                type: 'bar',

                data: {
                    labels: labels,

                    datasets: [
                        {
                            label: 'Shift 1 (7AM - 2PM)',
                            data: shift1Data,
                            backgroundColor: '#1982C4',
                            barThickness: 15,
                            borderRadius: 5
                        },
                        {
                            label: 'Shift 2 (2PM - 10PM)',
                            data: shift2Data,
                            backgroundColor: '#FF5733',
                            barThickness: 15,
                            borderRadius: 5
                        },
                        {
                            label: 'Shift 3 (10PM - 7AM)',
                            data: shift3Data,
                            backgroundColor: '#4CAF50',
                            barThickness: 15,
                            borderRadius: 5
                        }
                    ]
                },

                options: {
                    responsive: true,

                    plugins: {
                        legend: {
                            display: true
                        },
                        tooltip: {
                            enabled: true
                        }
                    },

                    scales: {
                        x: {
                            ticks: {
                                color: '#333',
                                font: {
                                    size: 12
                                }
                            },

                            title: {
                                display: true,
                                text: 'Date',
                                color: '#333',
                                font: {
                                    size: 14,
                                    weight: 'bold'
                                }
                            },

                            grid: {
                                offset: true
                            }
                        },

                        y: {
                            beginAtZero: true,

                            ticks: {
                                color: '#333',
                                font: {
                                    size: 11
                                },
                                stepSize: 1
                            },

                            title: {
                                display: true,
                                text: 'Counts',
                                color: '#333',
                                font: {
                                    size: 14,
                                    weight: 'bold'
                                }
                            }
                        }
                    }
                }
            });
        },

        error: function (xhr, status, error) {
            console.error('Error loading data:', error);
            alert('Error loading data');
        },

        complete: function () {
            $('#pageLoader').hide();
        }
    });
}
