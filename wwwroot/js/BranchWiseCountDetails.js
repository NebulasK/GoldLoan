let table;
let dvrIp;
let tableData = [];
function getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

$(document).ready(function () {

    let today = new Date().toISOString().split('T')[0];

    $("#fromDate").val(today);
    $("#toDate").val(today);

    //dvrIp = getQueryParam("dvrIp");
    dvrIp = sessionStorage.getItem('BranchWiseDvrIp');

    table = $('#branchwiseTable').DataTable({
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

    loadTable(today, today, dvrIp);
});

function loadTable(fromDate, toDate, dvrIp) {

    $.ajax({
        url: '/Dashboard/GetBranchwiseData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false, 

        data: {
            fromDate: fromDate,
            toDate: toDate,
            dvrIp: dvrIp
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.siteName,
                item.alertType,
                item.ticketDateTime,
                item.closureDateTime,
                item.timeDiff,
                item.remark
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

$("#showBtn").click(function () {

    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date Time is bigger than To Date Time!");
        return false;
    }

    loadTable(fromDate, toDate, dvrIp);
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
            "Site Name": String(item.siteName ?? ""),
            "Alert Type": String(item.alertType ?? ""),
            "Ticket Date Time": String(item.ticketDateTime ?? ""),
            "Closure Date Time": String(item.closureDateTime ?? ""),
            "Time Difference": String(item.timeDiff ?? ""),
            "Remark": String(item.remark ?? "")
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
            "Branchwise Data"
        );

        XLSX.writeFile(
            workbook,
            `BranchwiseData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});