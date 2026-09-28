let table;
let ClientName;

$(document).ready(function () {
    let today = new Date().toISOString().split('T')[0];
    $('#dateCME').val(today);
    loadTable();
});

// New Button
$("#Show").click(function () {
    window.location.href = "/AlertTypeSummary/AlertTypeSummary?t=" + new Date().getTime();
});

// Load Table
function loadTable() {
    let table = $('#LoadData').DataTable();
    $.ajax({
        url: '/AlertTypeSummary/GetAlertSummary?t=' + new Date().getTime(),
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
                item.alerttype,
                item.countalert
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

    // ==========================================
    // Excel Formula Injection Protection
    // ==========================================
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
            "Alert Name": sanitizeExcelValue(item.alerttype),
            "Count": sanitizeExcelValue(item.countalert)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // ==========================================
        // Force all worksheet cells to String
        // ==========================================

        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Alert Summery Report");

        XLSX.writeFile(workbook, `AlertSummeryReport_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});