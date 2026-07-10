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

$(document).ready(function () {

    let now = new Date();
    let oneHourBefore = new Date(now);
    oneHourBefore.setHours(oneHourBefore.getHours() - 1);

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    $("#fromDate").val(formatDateTimeLocal(oneHourBefore));
    $("#toDate").val(formatDateTimeLocal(now));

    table = $('#QueryDataTable').DataTable({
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

});
function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());

});

$("#showBtn").click(function () {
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
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "ID": String(item.id ?? ""),
            "Location": String(item.location ?? ""),
            "Alert Type": String(item.alerT_TYPE ?? ""),
            "Ticket Date Time": String(item.ticketDateTime ?? ""),
            "Ticket Receive Date Time": String(item.ticketReceiveDateTime ?? ""),
            "Closure Date Time": String(item.statuS_DATETIME ?? ""),
            "DVR IP": String(item.dvR_IP ?? ""),
            "Alarm Status": String(item.alarmStatus ?? ""),
            "Remark": String(item.remark ?? ""),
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
            "Ticket View Data"
        );

        XLSX.writeFile(
            workbook,
            `TicketViewData_${new Date().toISOString().split('T')[0]}.xlsx`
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