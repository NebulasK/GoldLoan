let table;
let ClientName;
let chartInstance = null;
// PIE CHART FUNCTION
let alertChart = null;
var siteAlertChartInstance = null;

$(document).ready(function () {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    // YYYY-MM-DD 
    const currentTime = now.toTimeString().slice(0, 8);
    // HH:mm:ss
    $('#txtDate').val(today);
    $('#txtDateTo').val(today);
    $('#trnTime').val('00:00:00');
    $('#trnTimeTo').val(currentTime);
    loadSiteName();
    loadAtm();
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    loadSiteName();
    loadAtm();
});

function loadSiteName() {
    let clientCode = $("#clientDropdown").val();

    $.ajax({
        url: "/AlertCreation/GetListSiteName",
        type: "GET",
        data: {
            clientCode: clientCode
        },
        success: function (response) {
            var ddl = $("#ddlSites");
            // Clear existing options
            ddl.empty();
            // Always add default option
            ddl.append(
                $("<option>", {
                    value: "-1",
                    text: "Select Site"
                })
            );
            ddl.append(
                $("<option>", {
                    value: "0",
                    text: "All"
                })
            );

            // Check null / empty response
            if (!response || response.length === 0) {
                return;
            }
            // Bind site names
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvrname,
                        text: item.dvrname
                    })
                );
            });
        },
        error: function () {
            var ddl = $("#siteDropdown");
            ddl.empty();
            ddl.append(
                $("<option>", {
                    value: "-1",
                    text: "All"
                })
            );
            alert("Unable to load site name.");
        }
    });
}

function loadAtm() {
    let clientCode = $("#clientDropdown").val();

    $.ajax({
        url: "/PiramalDataChart/LoadBranchComboAsClient",
        type: "GET",
        data: {
            Client_site: clientCode
        },
        success: function (response) {
            var ddl = $("#cmbBranch");
            // Clear existing options
            ddl.empty();
            // Always add default option
            ddl.append(
                $("<option>", {
                    value: "-1",
                    text: "Select ATM"
                })
            );
            ddl.append(
                $("<option>", {
                    value: "0",
                    text: "All"
                })
            );

            // Check null / empty response
            if (!response || response.length === 0) {
                return;
            }
            // Bind site names
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvrip,
                        text: item.branchcode
                    })
                );
            });
            LoadAlarmClientDVRIPWise($("#cmbBranch").val());
        },
        error: function () {
            var ddl = $("#cmbBranch");
            ddl.empty();
            ddl.append(
                $("<option>", {
                    value: "-1",
                    text: "Select Atm"
                })
            );
            alert("Unable to load atm.");
        }
    });
}
function LoadAlarmClientDVRIPWise(dvrIp) {
    let clientCode = $("#clientDropdown").val();

    if (dvrIp == "0") {
        $.ajax({
            url: "/PiramalDataChart/LoadAlarmClientWise",
            type: "GET",
            data: {
                Client_Site: clientCode
            },
            success: function (response) {
                var ddl = $("#ddlAlarm");
                // Clear existing options
                ddl.empty();
                // Always add default option
                ddl.append(
                    $("<option>", {
                        value: "-1",
                        text: "Select Alarm"
                    })
                );
                ddl.append(
                    $("<option>", {
                        value: "0",
                        text: "All"
                    })
                );
                // Check null / empty response
                if (!response || response.length === 0) {
                    return;
                }
                // Bind site names
                $.each(response, function (i, item) {
                    ddl.append(
                        $("<option>", {
                            value: item.alerttype,
                            text: item.alerttype
                        })
                    );
                });
            },
            error: function () {
                var ddl = $("#ddlAlarm");
                ddl.empty();
                ddl.append(
                    $("<option>", {
                        value: "-1",
                        text: "Select Alarm"
                    })
                );
                alert("Unable to load Alarm.");
            }
        });
    }
    else {

        $.ajax({
            url: "/PiramalDataChart/LoadAlarmClientDVRIPWise",
            type: "GET",
            data: {
                Client_Site: clientCode
            },
            success: function (response) {
                var ddl = $("#ddlAlarm");
                // Clear existing options
                ddl.empty();
                // Always add default option
                ddl.append(
                    $("<option>", {
                        value: "-1",
                        text: "Select Alarm"
                    })
                );
                ddl.append(
                    $("<option>", {
                        value: "0",
                        text: "All"
                    })
                );
                // Check null / empty response
                if (!response || response.length === 0) {
                    return;
                }
                // Bind site names
                $.each(response, function (i, item) {
                    ddl.append(
                        $("<option>", {
                            value: item.alerttype,
                            text: item.alerttype
                        })
                    );
                });
            },
            error: function () {
                var ddl = $("#ddlAlarm");
                ddl.empty();
                ddl.append(
                    $("<option>", {
                        value: "-1",
                        text: "Select Alarm"
                    })
                );
                alert("Unable to load Alarm.");
            }
        });
    }
}

$('#btnShow').click(function () {
    let Trandate = $("#txtDate").val() + " " + $("#trnTime").val();
    let TrandateTo = $("#txtDateTo").val() + " " + $("#trnTimeTo").val();
    LoadReport(Trandate, TrandateTo, $("#ddlAlarm").val(), $("#ddlSites").val());
});

var tableData = [];
var masterTicketData = [];  // store all rows

function LoadReport(param, param2, param3, dvrIp) {
    //============================================================
    // SELECTED VALUES
    //============================================================
    var Client_site = $('#clientDropdown').val();
    var DVR_IP = $("#ddlSites").val();
    var ALERT_TYPE = "";

    if ($("#ddlAlarm").val() == "0") {
        ALERT_TYPE = $("#ddlAlarm").val();
    } else {
        ALERT_TYPE = $("#ddlAlarm option:selected").text();
    }

    //============================================================
    // VALIDATION
    //============================================================
    if ($("#ddlSites").val() == "-1") {
        alert("Select Site");
        return false;
    }

    if ($("#ddlAlarm").val() == "-1") {
        alert("Select Alarm");
        return false;
    }

    if ($("#txtDate").val() == "") {
        alert("Please Enter Date");
        return false;
    }

    if ($("#trnTime").val() == "") {
        alert("Please Enter Time");
        return false;
    }

    if ($("#txtDateTo").val() == "") {
        alert("Please Enter To Date");
        return false;
    }

    if ($("#trnTimeTo").val() == "") {
        alert("Please Enter ToDate Time");
        return false;
    }

    //============================================================
    // DATE VALIDATION
    //============================================================
    var fromDateText = $('#txtDate').val();
    var toDateText = $('#txtDateTo').val();
    var fromParts = fromDateText.split('/');
    var toParts = toDateText.split('/');

    if (fromParts.length !== 1) {
        alert("Invalid From Date. Please Check");
        $('#txtDate').focus();
        return false;
    }

    if (toParts.length !== 1) {
        alert("Invalid To Date. Please Check");
        $('#txtDateTo').focus();
        return false;
    }

    if ($('#txtDate').val() > $('#txtDateTo').val()) {
        alert("From Date should be less than To Date");
        $('#txtDate').focus();
        return false;
    }

    //============================================================
    // CONVERT DD/MM/YYYY TO YYYY-MM-DD
    //============================================================
    var strReportFromDate = $('#txtDate').val();
    var strReportToDate = $('#txtDateTo').val();

    //============================================================
    // TIME FORMAT VALIDATION
    //============================================================
    var time = $('#trnTime').val();
    var timeCheck = /^(?:[01]\d|2[0-3]):(?:[0-5]\d):(?:[0-5]\d)$/.test(time);

    if (!timeCheck) {
        alert("Please check From Time");
        $('#trnTime').focus();
        return false;
    }

    var time1 = $('#trnTimeTo').val();
    var timeCheck1 = /^(?:[01]\d|2[0-3]):(?:[0-5]\d):(?:[0-5]\d)$/.test(time1);

    if (!timeCheck1) {
        alert("Please check To Time");
        $('#trnTimeTo').focus();
        return false;
    }

    //============================================================
    // START / END DATE TIME
    //============================================================
    var StartDate = strReportFromDate + " " + time;
    var EndDate = strReportToDate + " " + time1;

    //============================================================
    // CHECK DATE + TIME DIFFERENCE
    //============================================================
    var startDateTime = new Date(strReportFromDate + "T" + time);
    var endDateTime = new Date(strReportToDate + "T" + time1);

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        alert("Please check the date and time.");
        return false;
    }

    if (startDateTime > endDateTime) {
        alert("Please check From and To date time");
        $('#txtDate').focus();
        return false;
    }

    //============================================================
    // ALARM FILTER
    //============================================================
    var alarmTypeFilter = $('#ddlAlarm').val();

    //============================================================
    // CHART COUNT OBJECTS
    //============================================================
    var alertCount = {};
    var siteAlertCountExcludingOffice = {};

    //============================================================
    // DATATABLE
    //============================================================
    var table = $('#tblTickets').DataTable();

    //============================================================
    // AJAX
    //============================================================
    $.ajax({
        url: '/PiramalDataChart/LoadTicketView_Sitewise?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            StartDate: StartDate,
            EndDate: EndDate,
            ALERT_TYPE: $("#ddlAlarm").val(),
            DVR_IP: $("#ddlSites").val(),
            Client_site: $('#clientDropdown').val()
        },
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },
        //========================================================
        // BEFORE SEND
        //========================================================
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search('').draw();
        },
        //========================================================
        // SUCCESS
        //========================================================
        success: function (response) {
            //----------------------------------------------------
            // CHECK RESPONSE
            //----------------------------------------------------
            if (!Array.isArray(response)) {
                alert("Invalid data received from server.");
                return;
            }

            //----------------------------------------------------
            // SAVE RESPONSE
            //----------------------------------------------------
            tableData = response.slice();
            masterTicketData = response.slice();

            //----------------------------------------------------
            // NO DATA
            //----------------------------------------------------
            if (response.length === 0) {
                table.clear().draw();
                renderAlertPieChart([], [], []);
                renderAlertBarChart([], [], []);
                renderSiteAlertBarChart([], [], []);
                return;
            }

            //====================================================
            // CREATE DATATABLE ROWS
            //====================================================

            var rows = response.map(function (item) {
                //------------------------------------------------
                // START DATE TIME
                //------------------------------------------------
                var STARTDATETIME = item.startdatetime || item.STARTDATETIME || "";
                var STARTDATETIME1 = "";

                if (STARTDATETIME !== null && STARTDATETIME !== "") {
                    STARTDATETIME1 = STARTDATETIME;
                }

                //------------------------------------------------
                // STATUS DATE TIME
                //------------------------------------------------

                var STATUS_DATETIME = item.statusdatetime || item.STATUS_DATETIME || "";
                var STATUS_DATETIME1 = "";

                if (STATUS_DATETIME !== null && STATUS_DATETIME !== "") {
                    STATUS_DATETIME1 = STATUS_DATETIME;
                }

                //------------------------------------------------
                // ID
                //------------------------------------------------
                var id = item.id || item.ID || "";

                //------------------------------------------------
                // LOCATION
                //------------------------------------------------
                var site = item.location || item.LOCATION || "Unknown";
                var name = site;
                name = name.replace(/\s/g, "$");

                //------------------------------------------------
                // DVR IP
                //------------------------------------------------
                var ip = item.dvrip || item.DVR_IP || "";

                //------------------------------------------------
                // TICKET ID
                //------------------------------------------------
                var ticketid = item.ticketid || item.TICKET_ID || item.id || item.ID || "";

                //------------------------------------------------
                // TICKET TIME
                //------------------------------------------------
                var tickettime = "";
                var tm = "";
                var startValue = item.start || item.START || STARTDATETIME;

                if (startValue !== null && startValue !== "") {
                    tickettime = String(startValue).replace("T", "");
                    tm = tickettime.replace(/-/g, "").replace(/:/g, "").replace(/\s/g, "");
                }

                //------------------------------------------------
                // ALERT TYPE
                //------------------------------------------------
                var alarmType = item.alerttype || item.ALERT_TYPE || item.alarmtype || "";

                //================================================
                // CHART GROUPING
                //================================================
                if (alarmTypeFilter == "0") {
                    if (alarmType !== "") {
                        alertCount[alarmType] = (alertCount[alarmType] || 0) + 1;
                    }
                } else {
                    if (site !== "") {
                        alertCount[site] = (alertCount[site] || 0) + 1;
                    }
                }

                //================================================
                // EXCLUDE OFFICE OPEN / OFFICE CLOSE
                //================================================
                var alarmTypeUpper = String(alarmType).trim().toUpperCase();

                if (alarmTypeUpper !== "OFFICE OPEN" && alarmTypeUpper !== "OFFICE CLOSE") {
                    siteAlertCountExcludingOffice[site] = (siteAlertCountExcludingOffice[site] || 0) + 1;
                }

                //================================================
                // CAMERA FEED LINK
                //================================================
                var cameraFeed = '<a href="javascript:void(0);" class="view-dvr-info" data-ip="' + encodeURIComponent(ip) + '" data-ticketid="' + encodeURIComponent(ticketid) + '" data-tickettime="' + encodeURIComponent(tm) + '" data-alarmtype="V" data-location="' + encodeURIComponent(site) + '" style="text-decoration:underline;color:#0d6efd;cursor:pointer;"> Camera Feed </a>';

                //================================================
                // DATATABLE ROW
                //================================================
                return [
                    item.id,
                    item.location,
                    item.alerttype,
                    STARTDATETIME1,
                    item.ticketreceievedatetime,
                    STATUS_DATETIME1,
                    item.dvrip,
                    item.panelid,
                    item.remark,
                    item.ticketid,
                    cameraFeed,
                    item.closedbyuser
                ];
            });

            //====================================================
            // CHART DATA
            //====================================================
            var labels = Object.keys(alertCount);
            var dataCount = Object.values(alertCount);
            var colors = generateColors(labels.length);

            //====================================================
            // PIE CHART
            //====================================================
            renderAlertPieChart(labels, dataCount, colors);

            //====================================================
            // BAR CHART
            //====================================================
            renderAlertBarChart(labels, dataCount, colors);

            //====================================================
            // SITE ALERT BAR CHART
            //====================================================
            var siteLabels = Object.keys(siteAlertCountExcludingOffice);
            var siteData = Object.values(siteAlertCountExcludingOffice);
            var siteColors = generateColors(siteLabels.length);
            renderSiteAlertBarChart(siteLabels, siteData, siteColors);

            //====================================================
            // LOAD DATA INTO DATATABLE
            //====================================================
            table.clear();
            table.rows.add(rows);
            table.draw(false);

            //====================================================
            // PAGINATION
            //====================================================
            if (response.length > 10) {
                table.page.len(10);
            } else {
                table.page.len(-1);
            }
            table.draw(false);
        },

        //========================================================
        // ERROR
        //========================================================
        error: function (xhr, status, error) {
            alert("Unable to load report data.");
        },

        //========================================================
        // COMPLETE
        //========================================================
        complete: function () {
            $("#pageLoader").hide();
            $('.loader').hide();
        }
    });
    return true;
}

// Generate Excel
$("#excelBtn").click(function () {
    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);
    // Save original HTML
    const originalHtml = btn.html();

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {
        if (value === null || value === undefined) {
            return "";
        }
        const str = String(value);
        const trimmed = str.trimStart();

        if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
            return "'" + str;
        }
        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "ID": sanitizeExcelValue(item.id),
            "Location": sanitizeExcelValue(item.location),
            "Alert Type": sanitizeExcelValue(item.alerttype),
            "Start DateTime": sanitizeExcelValue(item.startdatetime),
            "Ticket Receive DateTime": sanitizeExcelValue(item.ticketreceievedatetime),
            "Status Datetime": sanitizeExcelValue(item.statusdatetime),
            "DVR IP": sanitizeExcelValue(item.dvrip),
            "Panel ID": sanitizeExcelValue(item.panelid),
            "Remark": sanitizeExcelValue(item.remark),
            "TicketID": sanitizeExcelValue(item.ticketid),
            "Closed By": sanitizeExcelValue(item.closedbyuser)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Ticket View Details");
        XLSX.writeFile(workbook, `Ticket_View_Details_${new Date().toISOString().split('T')[0]}.xlsx`);
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});

function renderAlertPieChart(labels, data, colors) {

    if (typeof window.Chart === "undefined") {
        return;
    }
    const canvas = document.getElementById("alertChart");

    if (!canvas) {
        return;
    }

    // Destroy old chart
    if (alertChart) {
        alertChart.destroy();
        alertChart = null;
    }

    alertChart = new window.Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",
            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: "#fff"
                    }
                }
            }
        }
    });
}

// ============================================================
// GET CANVAS SAFELY
// ============================================================
function getCanvas(id) {
    var canvas = document.getElementById(id);

    if (!canvas) {
        return null;
    }
    return canvas;
}

//01-10-2025
function generateColors(count) {
    const colors = [];
    const partSize = Math.floor(count / 3); // Divide count into 3 parts
    const remainder = count % 3; // Handle remainder if count is not divisible by 3
    // Set specific hues for Yellow, Green, and Blue
    const hues = [60, 120, 200];  // Yellow at 60°, Green at 120°, Blue at 200°
    // Set saturation to 80% for vibrancy
    const saturation = 80;
    // Set lightness to 60% for bright, vibrant colors (adjusted to prevent dullness)
    const lightness = 60;

    for (let part = 0; part < 3; part++) {
        const currentPartSize = part < remainder ? partSize + 1 : partSize; // Account for remainder

        for (let i = 0; i < currentPartSize; i++) {
            // Generate bright colors for Yellow, Green, and Blue with adjusted lightness
            colors.push(`hsl(${hues[part]}, ${saturation}%, ${lightness}%)`);
        }
    }
    return colors;
}

//Horizontal Bar Chart
function renderAlertBarChart(labels, dataCount, colors) {
    const ctx1 = $('#alertChart1')[0].getContext('2d');

    // Destroy existing chart instance if it exists
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Create horizontal bar chart
    chartInstance = new Chart(ctx1, {
        type: 'bar', // Keep this as 'bar'
        data: {
            labels: labels,
            datasets: [{
                label: 'Alert Count',
                data: dataCount,
                backgroundColor: colors,
                borderColor: '#333',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y', // ✅ This makes the chart horizontal
            responsive: true,
            layout: {
                padding: {
                    top: 20,
                    bottom: 20,
                    left: 20,
                    right: 20
                }
            },
            plugins: {
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (context) {
                            return `Count: ${context.parsed.x}`;
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Alerts - Horizontal Bar Chart',
                    color: '#9CA3AF'
                },
                datalabels: {
                    anchor: 'end',
                    align: 'right',
                    color: '#9CA3AF',
                    font: {
                        weight: 'bold'
                    },
                    formatter: function (value) {
                        return value;
                    }
                },
                legend: { display: false }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Count',
                        color: '#9CA3AF'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Alert Type',
                        color: '#9CA3AF'
                    },
                    ticks: {
                        autoSkip: false,
                        color: '#9CA3AF'
                    }
                }
            }
        },
        plugins: [ChartDataLabels]
    });
}

function setActiveButton(activeBtn, inactiveBtn) {
    // Active button: primary
    activeBtn.classList.remove('btn-secondary');
    activeBtn.classList.add('btn-primary');
    // Inactive button: secondary
    inactiveBtn.classList.remove('btn-primary');
    inactiveBtn.classList.add('btn-secondary');
}

function renderSiteAlertBarChart(labels, data, colors) {
    const ctx2 = $('#siteAlertChart')[0].getContext('2d');

    // Destroy previous instance if exists
    if (siteAlertChartInstance) {
        siteAlertChartInstance.destroy();
    }

    siteAlertChartInstance = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Alerts',
                data: data,
                backgroundColor: '#1982C4', // custom color
                borderColor: '#1982C4',     // custom color
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            onClick: function (evt, elements) {

                if (elements.length > 0) {
                    var index = elements[0].index;
                    var siteName = this.data.labels[index];
                    // Filter master data
                    var filteredData = masterTicketData.filter(function (item) {
                        return item.LOCATION === siteName &&
                            item.ALERT_TYPE !== "OFFICE OPEN" &&
                            item.ALERT_TYPE !== "OFFICE CLOSE";
                    });
                    // Re-render table
                    renderTableFromData(filteredData);
                    // Scroll table into view dynamically
                    const tableElement = document.getElementById('QueryData');
                    tableElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            },
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Sites'
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Total Alerts'
                    }
                }
            }
        }
    });
}

// ============================================================
// CAMERA FEED CLICK
// ============================================================
$(document).on("click", ".view-dvr-info", function () {
    var link = $(this);
    var ip = decodeURIComponent(link.attr("data-ip") || "");
    var ticketId = decodeURIComponent(link.attr("data-ticketid") || "");
    var ticketTime = decodeURIComponent(link.attr("data-tickettime") || "");
    var alarmType = decodeURIComponent(link.attr("data-alarmtype") || "");
    var location = decodeURIComponent(link.attr("data-location") || "");
    var formatted = ticketTime.substring(6, 8) + "/" + ticketTime.substring(4, 6) + "/" + ticketTime.substring(0, 4) + " " + ticketTime.substring(8, 10) + ":" + ticketTime.substring(10, 12) + ":" + ticketTime.substring(12, 14);

    // --------------------------------------------------------
    // Set modal information
    // --------------------------------------------------------
    $("#modalTicketId").text(ticketId);
    $("#modalTicketTime").text(formatted);
    $("#modalLocation").text(location);
    $("#modalDvrIp").text(ip);
    $("#modalAlarmType").text(alarmType);

    // --------------------------------------------------------
    // Save values for Update
    // --------------------------------------------------------
    $("#cameraFeedModal").data("ticketid", ticketId);
    $("#cameraFeedModal").data("alarmtype", alarmType);
    $("#cameraFeedModal").data("ip", ip);
    $("#cameraFeedModal").data("tickettime", ticketTime);

    // --------------------------------------------------------
    // Reset modal
    // --------------------------------------------------------
    $("#cameraFeedLoader").show();
    $("#cameraImageContainer").hide();
    $("#noCameraImage").hide();
    $("#cameraImageGallery").empty();
    $("#modalComments").val("");
    $("#modalStatus").val("Attended");

    // --------------------------------------------------------
    // Open Bootstrap modal
    // --------------------------------------------------------
    var modalElement = document.getElementById("cameraFeedModal");
    var modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();

    // --------------------------------------------------------
    // Load camera data
    // --------------------------------------------------------
    loadCameraFeed(ip, ticketId, ticketTime, alarmType);
});

// ============================================================
// LOAD CAMERA FEED
// ============================================================

function loadCameraFeed(ip, ticketId, ticketTime, alarmType) {

    $.ajax({
        url: "/PiramalDataChart/GetVideoVerification",
        type: "GET",
        data: {
            ip: ip,
            ticketid: ticketId,
            tickettime: ticketTime,
            alarmtype: alarmType
        },
        success: function (response) {
            $("#cameraFeedLoader").hide();
            if (!response || !response.success) {
                $("#noCameraImage").show();
                alert(response?.message || "Unable to load camera feed.");
                return;
            }
            // ------------------------------------------------
            // Load comments
            // ------------------------------------------------
            $("#modalComments").val(response.comments || "");

            // ------------------------------------------------
            // Load status
            // ------------------------------------------------
            if (response.status) {
                $("#modalStatus").val(response.status);
            }

            // ------------------------------------------------
            // Load images
            // ------------------------------------------------
            renderCameraImages(response.images);
        },
        error: function (xhr) {
            $("#cameraFeedLoader").hide();
            $("#noCameraImage").show();
            alert("Unable to load camera feed.");
        }
    });
}

// ============================================================
// RENDER CAMERA IMAGES
// ============================================================
function renderCameraImages(images) {
    var gallery = $("#cameraImageGallery");
    gallery.empty();

    if (!images || images.length === 0) {
        $("#cameraImageContainer").hide();
        $("#noCameraImage").show();
        return;
    }

    $("#noCameraImage").hide();
    $("#cameraImageContainer").show();

    $.each(images, function (index, item) {
        var html = `<div class="col-md-4">
                <div class="camera-image-card">
                    <img src="${item.image}" class="camera-image" data-image="${item.image}" alt="Camera Image"/>
                    <div class="camera-image-time">
                        <i class="bi bi-clock"></i>
                        ${item.pullDateTime || ""}
                    </div>
                </div>
            </div>`;
        gallery.append(html);
    });
}

// ============================================================
// IMAGE CLICK
// ============================================================
$(document).on("click", ".camera-image", function () {
    var image = $(this).attr("data-image");
    $("#cameraPreviewImage").attr("src", image);
    var modalElement = document.getElementById("cameraImagePreviewModal");
    var modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();
});

// ============================================================
// UPDATE CAMERA FEED COMMENT / STATUS
// ============================================================
$(document).on("click", "#btnModalUpdate", function () {
    var modal = $("#cameraFeedModal");
    var ticketId = modal.data("ticketid");
    var alarmType = modal.data("alarmtype");
    var comments = $("#modalComments").val().trim();
    var status = $("#modalStatus").val();

    // ----------------------------------------------------
    // Validation
    // ----------------------------------------------------
    if (!comments) {
        alert("Comments cannot be blank.");
        $("#modalComments").focus();
        return;
    }

    var button = $("#btnModalUpdate");
    var originalHtml = button.html();
    button.prop("disabled", true);
    button.html(`<span class="spinner-border spinner-border-sm"></span>Updating...`);

    // ----------------------------------------------------
    // AJAX
    // ----------------------------------------------------
    $.ajax({
        url: "/PiramalDataChart/UpdateVideoVerification",
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            ticketId: ticketId,
            alarmType: alarmType,
            comments: comments,
            status: status
        }),
        success:
            function (response) {
                if (response.success) {
                    alert("Comments Updated Successfully !!!");

                    // ------------------------------------
                    // Update DataTable row remark/status
                    // ------------------------------------
                    updateTicketRow(ticketId, comments, status);

                    // ------------------------------------
                    // Close modal
                    // ------------------------------------
                    var modalElement = document.getElementById("cameraFeedModal");
                    var modalInstance = bootstrap.Modal.getInstance(modalElement);

                    if (modalInstance) {
                        modalInstance.hide();
                    }
                }
                else {
                    alert(response.message || "Update failed.");
                }
            },
        error:
            function (xhr) {
                alert("Unable to update ticket.");
            },
        complete:
            function () {
                button.prop("disabled", false);
                button.html(originalHtml);
            }
    });
});

// ============================================================
// UPDATE DATATABLE ROW
// ============================================================
function updateTicketRow(ticketId, comments, status) {
    var dataTable = $('#tblTickets').DataTable();

    dataTable.rows().every(function () {
        var rowData = this.data();

        // TicketID is column index 9
        var rowTicketId = String(rowData[9] || "");

        if (rowTicketId === String(ticketId)) {
            // Remark = column 8
            rowData[8] = comments;
            // Status datetime = column 5
            rowData[5] = new Date().toLocaleString();
            this.data(rowData);
        }
    });
    dataTable.draw(false);
}