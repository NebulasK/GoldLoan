let table;
var clientName = sessionStorage.getItem("MoreInfoClientName");

$(document).ready(function () {
    $("#headerCN").html('<i class="bi bi-lock" style="font-size:25px;color:#f59e0b;"></i>' + 'Branch Details - ' + clientName);
    loadDVRData();
});

function loadDVRData() {
    let table = $('#branchOpenCloseTable').DataTable();

    $.ajax({
        url: '/Dashboard/GetBranchOpenCloseMoreInfoData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            ClientName: clientName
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
                item.location,
                item.openTime,
                item.closeTime,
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
                return "'" + str;
            }

            return str;
        }

        // =====================================================
        // Prepare Excel Data
        // =====================================================
        const excelData = tableData.map(item => ({
            "Branch Name": sanitizeExcelValue(item.location),
            "Standard Time": sanitizeExcelValue(item.openTime),
            "Branch Open/Close Time": sanitizeExcelValue(item.closeTime),
            "Remark": sanitizeExcelValue(item.remark)
        }));

        // =====================================================
        // Create Worksheet
        // =====================================================
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // =====================================================
        // Force all worksheet cells to TEXT
        // =====================================================
        Object.keys(worksheet).forEach(cell => {

            // Skip SheetJS metadata cells
            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        // =====================================================
        // Create Workbook
        // =====================================================
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Branch Open Close Data");

        // =====================================================
        // Download Excel File
        // =====================================================
        XLSX.writeFile(workbook, `BranchOpenCloseData_${new Date().toISOString().split("T")[0]}.xlsx`);

        // =====================================================
        // Restore Button
        // =====================================================
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});