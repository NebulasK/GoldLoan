let table;
let ClientName;

$(document).ready(function () {
    loadTable();
});

// New Button
$("#ADUserAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/ADUser/ADUserAddEdit?t=" + new Date().getTime();
});

// Load Table
function loadTable() {
    let table = $('#ListCMEUserLogOutTable').DataTable();

    $.ajax({
        url: '/CMEUserLogOut/GetLogoutData?t=' + new Date().getTime(),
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
                item.name,
                item.loginuser,
                item.loginstatus,
                item.logtime,
                item.loginip,
                item.loginport == '4469' ? 'AD' : item.loginport == '4470' ? 'PIR' : '',
                '<button class="btn btn-sm btn-primary" onclick="LogOut(' + item.srno + ', \'' + item.loginip + '\', ' + item.loginport + ')"><b>Logout</b></button>']);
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
    btn.html(`<span class="spinner-border spinner-border-sm me-1"></span> Downloading...`);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "Name": sanitizeExcelValue(item.name),
            "Login User": sanitizeExcelValue(item.loginuser),
            "Login Status": sanitizeExcelValue(item.loginstatus),
            "Login Time": sanitizeExcelValue(item.logtime),
            "Login IP": sanitizeExcelValue(item.loginip),
            "AD/PIR": sanitizeExcelValue(item.loginport == '4469' ? 'AD' : item.loginport == '4470' ? 'PIR' : '')
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith("!")) {
                return;
            }
            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "AD User List");
        XLSX.writeFile(workbook, `ADUser_${new Date().toISOString().split('T')[0]}.xlsx`);
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});

function LogOut(srNo, loginIP, panelPort) {

    $.ajax({
        url: "/CMEUserLogOut/DashADLogout",
        type: "POST",
        data: {
            code: srNo,
            ipAddress: loginIP,
            port: panelPort
        },
        success: function (response) {
            if (response.success) {
                alert(response.message);
            } else {
                alert(response.message);
            }
        },
        error: function () {
            alert("Server Error");
        }
    });
}
