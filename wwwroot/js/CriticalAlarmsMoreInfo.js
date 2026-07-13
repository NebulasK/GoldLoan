let table;
let ClientName;
let tableData = [];
let imageList = [];
let currentImageIndex = 0;
let pageGroupStart = 0;
const pageSize = 10;
let isAutoPlay = false;
let autoPlayInterval = null;

$(document).ready(function () {

    ClientName = sessionStorage.getItem('MoreInfoClientName');

    $("#clientNameCriticalAlarm").html(
        '<i class="bi bi-shield-check" style="font-size:25px;color:#ef4444;"></i>' + ' Critical Alarms - ' + ClientName
    );

    let today = new Date().toISOString().split('T')[0];

    $("#fromDate").val(today);
    $("#toDate").val(today);

    table = $('#criticalAlarmTable').DataTable({
        pageLength: 10,
        lengthChange: true,
        lengthMenu: [10, 25, 50, 100],
        searching: true,
        paging: true,
        ordering: true,
        language: { search: "" },
        initComplete: function () {
            let input = $('.dataTables_filter input');
            input.attr('placeholder', 'Search...');
        }
    });

    loadTable(today, today, ClientName);
});


$("#showBtn").click(function () {

    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date is bigger than To Date!");
        return false;
    }

    loadTable(fromDate, toDate, ClientName);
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
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "ID": String(item.id ?? ""),
            "Location": String(item.location ?? ""),
            "Alert Type": String(item.alerT_TYPE ?? ""),
            "Ticket Date Time": String(item.startdatetime ?? ""),
            "Closure Date Time": String(item.statuS_DATETIME ?? ""),
            "Ticket ID": String(item.tickeT_ID ?? "")
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!'))
                return;

            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Critical Alarms Data"
        );

        XLSX.writeFile(
            workbook,
            `CriticalAlarmsData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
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
function loadTable(fromDate, toDate, ClientName) {

    $.ajax({
        url: '/Dashboard/GetCriticalAlarmsMoreInfoData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            fromDate: fromDate,
            toDate: toDate,
            clientName: ClientName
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
                item.alerT_TYPE,
                item.startdatetime,
                item.statuS_DATETIME,
                item.remark,
                item.tickeT_ID,
                `<a href="javascript:void(0)"
                    class="camera-feed-link"
                    data-url="${item.cameraFeedUrl}"
                    data-id="${item.id}"
                    data-ticket="${item.tickeT_ID}"
                    data-time="${item.startdatetime}"
                    data-location="${item.location}">
                    Camera Feed
                </a>`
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

    if (start > 0)
    {
        html += `<button class="btn btn-sm btn-outline-light me-1 pagination-nav-btn" onclick="prevPageGroup()"> <i class="bi bi-arrow-left-circle"></i> </button> `;
    }

    for (let i = start; i < end; i++)
    {
        html += `<button class="btn btn-sm ${i === currentImageIndex ? 'btn-primary' : 'btn-outline-light'} me-1" onclick="renderImage(${i})"> ${i + 1} </button> `;
    }

    if (end < imageList.length)
    {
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

