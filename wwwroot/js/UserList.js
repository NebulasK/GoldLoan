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
    loadTable();
});

$("#userAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/UserList/UserAdd?t=" + new Date().getTime();
});
function Update(code) {
    sessionStorage.setItem("EditUserCode", code);
    window.location.href = "/UserList/UserAdd?t=" + new Date().getTime();
}

function loadTable() {
    let table = $('#ListUserTable').DataTable();
    $.ajax({
        url: '/UserList/GetListUserData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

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
            // console.log(response);
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.code + ')"><b>Edit</b></button>',
                item.code,
                item.firstName,
                item.lastName,
                item.eMail,
                item.contactNo,
                item.clienT_NAME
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
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "SrNo": sanitizeExcelValue(item.code),
            "First Name": sanitizeExcelValue(item.firstName),
            "Last Name": sanitizeExcelValue(item.lastName),
            "Email ID": sanitizeExcelValue(item.eMail),
            "Contact Number": sanitizeExcelValue(item.contactNo),
            "Client": sanitizeExcelValue(item.clienT_NAME)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "List User Data");

        XLSX.writeFile(workbook, `ListUserData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});