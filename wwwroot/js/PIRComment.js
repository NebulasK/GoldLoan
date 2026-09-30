let table;
let ClientName;

$(document).ready(function () {
    loadTable();
});

// New Button
$("#PIRCommentAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/PIRComment/PIRCommentAddEdit?t=" + new Date().getTime();
});

// Edit Button
function Update(srNo) {
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/PIRComment/PIRCommentAddEdit?id=" + srNo;
}

// Load Table
function loadTable() {
    let table = $('#ListPIRCommentTable').DataTable();
    $.ajax({
        url: '/PIRComment/GetListPIRComment?t=' + new Date().getTime(),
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.srno + ')"><b>Edit</b></button>',
                item.srno,
                item.comments,
                item.type,
                item.strisactive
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
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "SrNo": sanitizeExcelValue(item.srno),
            "Comments": sanitizeExcelValue(item.comments),
            "Type": sanitizeExcelValue(item.type),
            "IsActive": sanitizeExcelValue(item.strisactive)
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "PIR Comment List");

        XLSX.writeFile(workbook, `PIRComment_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});