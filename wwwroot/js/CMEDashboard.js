let hourlyChart = null;
let DayAndShiftwiseAlertsData = [];
let myGroupedBarChart
let myBarChart = null;

$(document).ready(function () {

    LoadUser();

    const now = new Date();

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Format for display: DD/MM/YYYY
    const formatDisplayDate = (date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    };

    const startOfMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
    );

    // Date inputs need YYYY-MM-DD
    $('#dateCME').val(formatDate(startOfMonth));
    $('#dateCMETo').val(formatDate(now));

    // Dashboard boxes need DD/MM/YYYY
    const formattedDate = formatDisplayDate(startOfMonth);
    const formattedDateto = formatDisplayDate(now);

    $('#box1-value').text(formattedDate);
    $('#box2-value').text(formattedDateto);

    // Set time range
    $('#fromTime').val('00:00:00');
    $('#toTime').val('23:59:59');

    loadTable();
});

$("#cmbUserMaster").change(function () {
    LoadUser();
});

$("#Show").click(function () {
    loadTable();
});


// ======================================================
// LOAD USER
// ======================================================
function LoadUser() {

    $.ajax({
        url: "/CMEDashboard/LoadUser",
        type: "GET",

        success: function (response) {

            var ddl = $("#cmbUserMaster");

            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $("<option>", {
                        value: item.login,
                        text: item.name
                    })
                );

            });
        },

        error: function () {

            alert("Unable to load panel model.");
        }
    });

}

// Load Table
function loadTable() {

    $.ajax({
        url: '/CMEDashboard/GetCMEReport_CMEDashboard?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            StartDate: $('#dateCME').val(),
            EndDate: $('#dateCMETo').val(),
            User: $('#cmbUserMaster').val()
        },

        beforeSend: function () {
            $('#pageLoader').css('display', 'flex');
        },

        success: function (response) {

            // Validate response first
            if (!Array.isArray(response)) {
                console.error('Invalid response:', response);
                return;
            }

            // Sort by count descending
            response.sort((a, b) => Number(b.count) - Number(a.count));

            // Extract labels and values
            const labels = response.map(obj => obj.name);
            const values = response.map(obj => Number(obj.count));

            // Calculate totals
            const totalCount = values.reduce(
                (sum, val) => sum + val,
                0
            );

            const totalUsers = response.length;

            // Update dashboard boxes
            $('#box3-value').text(totalCount);
            $('#box4-value').text(totalUsers);

            // Get canvas
            const canvas = document.getElementById('myBarChart');

            if (!canvas) {
                console.error('Canvas #myBarChart not found.');
                return;
            }

            // IMPORTANT:
            // Destroy existing Chart.js instance
            if (myBarChart) {
                myBarChart.destroy();
                myBarChart = null;
            }

            // Also check if Chart.js already has a chart
            const existingChart = Chart.getChart(canvas);

            if (existingChart) {
                existingChart.destroy();
            }

            // Create new chart
            const ctx = canvas.getContext('2d');

            myBarChart = new Chart(ctx, {
                type: 'bar',

                data: {
                    labels: labels,

                    datasets: [{
                        label: 'Count',
                        data: values,

                        backgroundColor: '#1982C4',

                        barThickness: 10,
                        maxBarThickness: 10,

                        categoryPercentage: 0.8,
                        barPercentage: 1.0
                    }]
                },

                options: {
                    indexAxis: 'y',

                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            display: false
                        },

                        tooltip: {
                            enabled: true
                        }
                    },

                    scales: {
                        x: {
                            beginAtZero: true,

                            ticks: {
                                color: '#333',
                                font: {
                                    size: 12
                                }
                            },

                            title: {
                                display: true,
                                text: 'Count',
                                color: '#333',
                                font: {
                                    size: 14,
                                    weight: 'bold'
                                }
                            }
                        },

                        y: {
                            ticks: {
                                color: '#333',
                                font: {
                                    size: 11
                                }
                            },

                            title: {
                                display: true,
                                text: 'Closed By User',
                                color: '#333',
                                font: {
                                    size: 14,
                                    weight: 'bold'
                                }
                            },

                            grid: {
                                offset: true
                            }
                        }
                    }
                }
            });
        },

        error: function (xhr, status, error) {

            console.error(
                'Error loading data:',
                error
            );

            alert('Error loading data');
        },

        complete: function () {
            $('#pageLoader').hide();
        }
    });
}