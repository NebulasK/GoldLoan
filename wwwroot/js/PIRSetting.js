let table;
let ClientName;

$(document).ready(function () {
    loadTable();
});

// Edit Button
function Update(srNo) {
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/PIRSetting/PIRSettingEdit?id=" + srNo;
}

// Load Table
function loadTable() {
    let table = $('#ListPIRSettingTable').DataTable();
    $.ajax({
        url: '/PIRSetting/GetListPIRSetting?t=' + new Date().getTime(),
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
                '<button class="btn btn-sm btn-primary" onclick="SaveD(' + item.srno + ')"><b>Day-Night</b></button>',
                item.clientname === 'JKBL'
                    ? '<button class="btn btn-sm btn-primary" onclick="SaveJKBL(' + item.srno + ')"><b>Night</b></button>'
                    : '<button class="btn btn-sm btn-primary" onclick="SaveN(' + item.srno + ')"><b>Night</b></button>',
                item.srno,
                item.clientname,
                item.motionfromtime,
                item.motiontotime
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
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "SrNo": sanitizeExcelValue(item.srno),
            "Client Name": sanitizeExcelValue(item.clientname),
            "Motion Panel From": sanitizeExcelValue(item.motionfromtime),
            "Motion Panel To": sanitizeExcelValue(item.motiontotime)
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "AD Comment List");

        XLSX.writeFile(workbook, `ADComment_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});



// ======================================================
// SAVE AND UPDATE
// ======================================================
function SaveD(code) {

    $.ajax({

        url: "/PIRSetting/UpdatePIRSetting",

        type: "POST",

        cache: false,

        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data: {
            Code: code,
            Timer1: "00:00",
            Timer2: "23:59"
        },


        success: function (res) {
            if (res.success) {
                alert(res.message);
            }
            else {
                alert(res.message);
            }
        },
        error: function (xhr) {
            console.log(
                xhr.responseText
            );
            alert(
                "Something went wrong."
            );
            $("#txtAlarmCode").focus();
        }
    });
}


function SaveN(code) {

    $.ajax({

        url: "/PIRSetting/UpdatePIRSetting",

        type: "POST",

        cache: false,

        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data: {
            Code: code,
            Timer1: "20:00",
            Timer2: "08:00"
        },


        success: function (res) {
            if (res.success) {
                alert(res.message);
            }
            else {
                alert(res.message);
            }
        },
        error: function (xhr) {
            console.log(
                xhr.responseText
            );
            alert(
                "Something went wrong."
            );
            $("#txtAlarmCode").focus();
        }
    });
}

function SaveJKBL(code) {

    $.ajax({

        url: "/PIRSetting/UpdatePIRSetting",

        type: "POST",

        cache: false,

        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data: {
            Code: code,
            Timer1: "18:00",
            Timer2: "09:00"
        },


        success: function (res) {
            if (res.success) {
                alert(res.message);
            }
            else {
                alert(res.message);
            }
        },
        error: function (xhr) {
            console.log(
                xhr.responseText
            );
            alert(
                "Something went wrong."
            );
            $("#txtAlarmCode").focus();
        }
    });
}