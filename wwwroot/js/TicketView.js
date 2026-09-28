let table;
let ClientName;
let tableData = [];
let imageList = [];
let currentImageIndex = 0;
let pageGroupStart = 0;
const pageSize = 10;
let isAutoPlay = false;
let autoPlayInterval = null;
let selectedTabValue = null;
let MultiSingle = null;

$(document).ready(function () {

    let today = new Date().toISOString().split('T')[0];
    let savedClient = sessionStorage.getItem("selectedClient");
    selectedTabValue = document.querySelector(".ticket-tab.active").value;

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    $("#fromDate").val(today);
    $("#toDate").val(today);
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
});

$("#showBtn").click(function () {

    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date is bigger than To Date!");
        return false;
    }

    loadTable();
});

$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {
        // =====================================================
        // Excel / CSV Formula Injection Protection
        // =====================================================
        function sanitizeExcelValue(value) {

            if (value === null || value === undefined) {
                return "";
            }

            const str = String(value);

            // Check after removing leading whitespace
            const trimmed = str.trimStart();

            // Prevent Excel from interpreting the value as a formula
            if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
                // Prefix with apostrophe so Excel treats it as text
                return "'" + str;
            }

            return str;
        }

        // =====================================================
        // Prepare Excel Data
        // =====================================================
        const excelData = tableData.map(item => ({
            "ID": sanitizeExcelValue(item.id),
            "Location": sanitizeExcelValue(item.location),
            "Alert Type": sanitizeExcelValue(item.alerT_TYPE),
            "Ticket Date Time": sanitizeExcelValue(item.ticketDateTime),
            "Ticket Receive Date Time": sanitizeExcelValue(item.ticketReceiveDateTime),
            "Closure Date Time": sanitizeExcelValue(item.statuS_DATETIME),
            "DVR IP": sanitizeExcelValue(item.dvR_IP),
            "Alarm Status": sanitizeExcelValue(item.alarmStatus),
            "Remark": sanitizeExcelValue(item.remark),
            "Ticket ID": sanitizeExcelValue(item.tickeT_ID)
        }));

        // =====================================================
        // Create Worksheet
        // =====================================================
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // =====================================================
        // Force all worksheet cells to TEXT
        // =====================================================
        Object.keys(worksheet).forEach(cell => {

            // Skip SheetJS metadata
            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        // =====================================================
        // Create Workbook
        // =====================================================
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Ticket View Data");

        // =====================================================
        // Download Excel File
        // =====================================================
        XLSX.writeFile(workbook, `TicketViewData_${new Date().toISOString().split("T")[0]}.xlsx`);

        // =====================================================
        // Restore Button
        // =====================================================
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

$("#updateBtn").click(function () {

    $.ajax({
        url: '/Dashboard/UpdateCameraFeedStatus',
        type: 'POST',
        data: {
            ticketId: $("#modalTicketId").text().trim(),
            alarmStatus: $("#modalStatus").val(),
            remark: $("#modalComments").val()
        },
        success: function (response) {
            alert(response.message);
        },
        error: function (xhr) {
            if (xhr.responseJSON && xhr.responseJSON.message) {
                alert(xhr.responseJSON.message);
            } else {
                alert("An error occurred while updating.");
            }
        }
    });

});

//Portal Status Dropdown Change Event

document.getElementById("portalStatus").addEventListener("change", function () {
    getPortalValue();
});
function getPortalValue() {
    let selectedPortalValue = document.getElementById("portalStatus").value;

    if (selectedPortalValue === "All") {
        selectedPortalValue = "'Test,Qc,Live,Dismantle,Service,Low Priority'";
        MultiSingle = "Multi";
    } else {
        selectedPortalValue = `${selectedPortalValue}`;
        MultiSingle = "Single";
    }

    return selectedPortalValue;
}

//Portal Status Dropdown Change Event

//Blue Glow Effect Tab Change

document.querySelectorAll(".ticket-tab").forEach(tab => {
    tab.addEventListener("click", function () {

        document.querySelector(".ticket-tab.active").classList.remove("active");

        this.classList.add("active");

        selectedTabValue = this.value;
        //console.log(selectedTabValue);
    });
});
//Blue Glow Effect Tab Change

function loadTable() {
    let table = $('#ticketViewTable').DataTable();

    var alarm_type = "";
    var alarmstatus = "";

    if (selectedTabValue == 'VA') {
        alarm_type = 'V';
        alarmstatus = 'ACTIVE';
    }
    else if (selectedTabValue == 'VC') {
        alarm_type = 'V';
        alarmstatus = 'Closed';
    }
    else if (selectedTabValue == 'V') {
        alarm_type = 'V';
        alarmstatus = 'VAll';
    }
    else {
        alarm_type = selectedTabValue;
        alarmstatus = 'VAll';
    }

    $.ajax({
        url: '/TicketView/GetTicketViewData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            fromDate: $("#fromDate").val(),
            toDate: $("#toDate").val(),
            clientName: $("#clientDropdown").val(),
            alarmtype: alarm_type,
            status: getPortalValue(),
            multisingle: MultiSingle,
            alarmstatus: alarmstatus
        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#pageLoader").css("display", "flex");

            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response; // Save for Excel export

            console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.id,
                item.location,
                item.branchCode,
                item.alerT_TYPE,
                item.ticketDateTime,
                item.ticketReceiveDateTime,
                item.closeDateTime,
                item.dvR_IP,
                item.alarmStatus,
                item.remark,
                item.tickeT_ID,
                `<a href="javascript:void(0)" class="camera-feed-link" data-url="${item.cameraFeedUrl}" data-id="${item.id}" data-ticket="${item.tickeT_ID}" data-time="${item.ticketDateTime}" data-location="${item.location}"> Camera Feed </a>`
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// Camera Feed Button Click

$(document).on("click", ".camera-feed-link", function () {

    let ticketId = $(this).data("ticket");

    $("#modalTicketId").text(ticketId);
    $("#modalTicketTime").text($(this).data("time"));
    $("#modalLocation").text($(this).data("location"));

    $.ajax({
        url: "/Dashboard/GetDvrImages",
        type: "GET",
        data: { ticketId: ticketId },
        success: function (res) {

            resetImageViewer();

            imageList = res || [];
            currentImageIndex = 0;

            isAutoPlay = false;
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
            renderAutoPlayButton();

            if (imageList.length > 0) {
                renderImage(0);
                renderPagination();
            } else {
                //$("#modalImage").attr("src", " ");
                $("#imagePagination").html("<span class='text-white'>No images found</span>");
            }
        }
    });

    $.ajax({
        url: '/Dashboard/GetCameraFeedStatus/',
        type: 'GET',
        data: { ticketId: ticketId },
        success: function (response) {

            if (response.alarmStatus != "Closed") { response.alarmStatus = "Attended" }

            $("#modalStatus").val(response.alarmStatus);
            $("#modalComments").val(response.remark);
        }
    });

    $("#cameraFeedModal").modal("show");
});

$('#cameraFeedModal').on('show.bs.modal', function () {
    $("#mainContent").addClass("page-blur");
});

$('#cameraFeedModal').on('hidden.bs.modal', function () {
    $("#mainContent").removeClass("page-blur");
});

// Camera Feed Button Click

// Image Pagination Code

function resetImageViewer() {
    imageList = [];
    currentImageIndex = 0;
    pageGroupStart = 0;

    isAutoPlay = false;
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;

    $("#modalImage").attr("src", "");
    $("#imagePagination").html("");
    renderAutoPlayButton();
}
function renderImage(index) {
    currentImageIndex = index;
    $("#modalImage").attr("src", imageList[index]);
    renderPagination();
    renderAutoPlayButton();
}
function renderPagination() {

    let html = "";

    let start = pageGroupStart;
    let end = Math.min(start + pageSize, imageList.length);

    if (start > 0) {
        html += `<button class="btn btn-sm btn-outline-light me-1 pagination-nav-btn" onclick="prevPageGroup()"> <i class="bi bi-arrow-left-circle"></i> </button> `;
    }

    for (let i = start; i < end; i++) {
        html += `<button class="btn btn-sm ${i === currentImageIndex ? 'btn-primary' : 'btn-outline-light'} me-1" onclick="renderImage(${i})"> ${i + 1} </button> `;
    }

    if (end < imageList.length) {
        html += `<button class="btn btn-sm btn-outline-light pagination-nav-btn" onclick="nextPageGroup()"> <i class="bi bi-arrow-right-circle"></i> </button> `;
    }

    $("#imagePagination").html(html);
}
function nextPageGroup() {
    pageGroupStart += pageSize;

    // auto adjust image selection
    currentImageIndex = pageGroupStart;

    renderImage(currentImageIndex);
}

function prevPageGroup() {
    pageGroupStart -= pageSize;

    if (pageGroupStart < 0)
        pageGroupStart = 0;

    currentImageIndex = pageGroupStart;

    renderImage(currentImageIndex);
}

// Image Pagination Code

// Auto Play Button Code
function renderAutoPlayButton() {
    let oldBtn = $("#autoPlayBtnWrapper button");
    if (oldBtn.length) {
        let tooltipInstance = bootstrap.Tooltip.getInstance(oldBtn[0]);
        if (tooltipInstance) {
            tooltipInstance.dispose();
        }
    }

    let icon = isAutoPlay
        ? `<i class="bi bi-pause-fill"></i>`
        : `<i class="bi bi-play-fill"></i>`;

    let title = isAutoPlay ? "Pause Auto Play" : "Start Auto Play";

    let html = `<button class="btn btn-primary auto-play-pill" onclick="toggleAutoPlay()" data-bs-toggle="tooltip" data-bs-placement="top" title="${title}"> ${icon} </button> `;

    $("#autoPlayBtnWrapper").html(html);

    const btn = $("#autoPlayBtnWrapper button")[0];
    if (btn) {
        new bootstrap.Tooltip(btn);
    }
}

function toggleAutoPlay() {

    if (imageList.length === 0) return;

    isAutoPlay = !isAutoPlay;

    renderAutoPlayButton();

    if (isAutoPlay) {

        autoPlayInterval = setInterval(() => {

            currentImageIndex++;

            if (currentImageIndex >= imageList.length) {
                currentImageIndex = 0; // loop back
            }

            // move group if needed
            pageGroupStart = Math.floor(currentImageIndex / pageSize) * pageSize;

            renderImage(currentImageIndex);

        }, 1000);

    } else {

        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

// Auto Play Button Code