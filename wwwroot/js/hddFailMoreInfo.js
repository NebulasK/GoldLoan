let table;

var clientName = sessionStorage.getItem("MoreInfoClientName");

$(document).ready(function () {

    $("#headerCH").html('<i class="bi bi-hdd-fill me-2" style="font-size:25px;color:#ef4444;"></i>' + 'HDD Fail - ' + clientName);

    loadHDDData();

});

function loadHDDData() {
    let table = $('#HDDStatusTable').DataTable();
    $.ajax({
        url: '/DVRHealth/GetHDDMoreInfoData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            Status: 2,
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

            //console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.siteName,
                item.atM1ID,
                item.hddStatus1,
                item.last_Login_Sucess,
                item.lastUpdate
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
                // Prefix with apostrophe so Excel treats it as text
                return "'" + str;
            }

            return str;
        }

        // =====================================================
        // Prepare Excel Data
        // =====================================================
        const excelData = tableData.map(item => ({
            "Site Name": sanitizeExcelValue(item.siteName),
            "ATM ID": sanitizeExcelValue(item.atM1ID),
            "HDD Status": sanitizeExcelValue(item.hddStatus1),
            "Last Communication": sanitizeExcelValue(item.last_Login_Sucess),
            "Last Scanned": sanitizeExcelValue(item.lastUpdate)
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "HDD Fail Data");

        // =====================================================
        // Download Excel File
        // =====================================================
        XLSX.writeFile(workbook, `HDDFailData_${new Date().toISOString().split("T")[0]}.xlsx`);

        // =====================================================
        // Restore Button
        // =====================================================
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});