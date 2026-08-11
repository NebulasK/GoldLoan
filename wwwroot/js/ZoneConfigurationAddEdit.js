let ClientName;
let editUserCode;
// Save Update button hide show
$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    editUserCode = sessionStorage.getItem("EditUserCode");
    if (editUserCode) {
        $("#saveBtn").html('<i class="bi bi-save"></i> Update');
        loadData(editUserCode);
    }
    else {
        $("#saveBtn").html('<i class="bi bi-save"></i> Save');
    }
    loadPanelModel();
    loadPanelType();
});


$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    // LoadSiteNetworkStatusReport();
});

// Save Edit Button Click
$("#saveBtn").click(function () {
    ADCommentAdd();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/ZoneConfiguration/ZoneConfiguration?t=" + new Date().getTime();
});

// New button click
$("#newBtn").click(function () {
    $("#txtAlarmCode").val("");
    $("#txtAlarmName").val("");
    $("#txtDescription").val("");
    $("#txtCameraNo").val("");
    $("#divChildElement").css('display', 'block');
});

// Show Button Click
$("#showBtn").click(function () {
    let clientCode = $("#clientDropdown").val();
    let panelModel = $("#panelModelDropdown option:selected").text()
    let panelType = $("#panelTypeDropdown").val();
    $("#divChildElement").css('display', 'none'); 
    LoadShowList(clientCode, panelModel, panelType);
});

// Load Panel Model
function loadPanelModel() {

    $.ajax({
        url: '/ZoneConfiguration/GetListPanelModelZoneConfiguration',
        type: 'GET',
        success: function (response) {

            var ddl = $("#panelModelDropdown");
            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.panelcode,
                        text: item.panelmodel
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load panel model.");
        }
    });
}

// Load Panel Type
function loadPanelType() {

    $.ajax({
        url: '/ZoneConfiguration/GetListPanelTypeZoneConfiguration',
        type: 'GET',
        success: function (response) {

            var ddl = $("#panelTypeDropdown");
            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.code,
                        text: item.name
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load panel model.");
        }
    });
}

// Show button list
function LoadShowList(clientCode, panelModel, panelType) {
    let table = $('#ZoneConfigTable').DataTable();
    $.ajax({
        url: '/ZoneConfiguration/GetShowZoneConfiguration?t=' + new Date().getTime(),
        type: 'GET',
        data: {
            clientCode: clientCode,
            panelModel: panelModel,
            panelType: panelType
        },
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
                item.alarmcode,
                item.alarmname,
                item.alarmdesc,
                item.cameranumber,
    //             `<select class="form-select form-select-sm alarmType">
    //     <option value="V" ${item.alarmtype == "V" ? "selected" : ""}>Video Required</option>
    //     <option value="N" ${item.alarmtype == "N" ? "selected" : ""}>Notification</option>
    // </select>`,

    //             Is Critical
    //             `<select class="form-select form-select-sm isCritical">
    //     <option value="1" ${item.iscritical == "1" ? "selected" : ""}>Yes</option>
    //     <option value="0" ${item.iscritical == "0" ? "selected" : ""}>No</option>
    // </select>`,

    //             Is Motion
    //             `<select class="form-select form-select-sm isMotion">
    //     <option value="1" ${item.ismotion == "1" ? "selected" : ""}>Yes</option>
    //     <option value="0" ${item.ismotion == "0" ? "selected" : ""}>No</option>
    // </select>`,

    //             Notify Email
    //             `<select class="form-select form-select-sm sendMail">
    //     <option value="1" ${item.sendmail == "1" ? "selected" : ""}>Yes</option>
    //     <option value="0" ${item.sendmail == "0" ? "selected" : ""}>No</option>
    // </select>`,

    //             `<button class="btn btn-sm btn-primary" onclick="Update(${item.srno})">
    //     <b>Edit</b>
    // </button>`,
                item.alarmtype,
                item.iscritical,
                item.ismotion,
                item.sendmail,
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.srno + ')"><b>Edit</b></button>',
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

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);
    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "Alarm Code": String(item.alarmcode ?? ""),
            "Alarm Name": String(item.alarmname ?? ""),
            "Description": String(item.alarmdesc ?? ""),
            "Camera No": String(item.cameranumber ?? ""),
            "Alarm Type": item.alarmtype == "V" ? "Video Required" : "Notification",
            "Is Critical": item.iscritical == 1 ? "Yes" : "No",
            "Is Motion": item.ismotion == 1 ? "Yes" : "No",
            "Notify Email": item.sendmail == 1 ? "Yes" : "No"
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
            "Zone Configuration Data List"
        );

        XLSX.writeFile(
            workbook,
            `ZoneConfigurationData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});



// Load code wise data
function loadData(editUserCode) {
    $.ajax({
        url: "/ADComment/GetADCommentData",
        type: "GET",
        data: {
            code: editUserCode
        },
        success: function (res) {
            $("#txtComment").val(res[0].comments)
            $("input[name='activate'][value='" + res[0].isactive + "']")
                .prop("checked", true);
        }
    });
}

// Save And Update
function ADCommentAdd() {

    var ADComment = $("#txtComment").val();

    if (ADComment == "") {
        alert("Please Enter Comment.");
        $("#txtComment").focus();
        return;
    }
    editUserCode = sessionStorage.getItem("EditUserCode");
    $.ajax({
        url: '/ADComment/AddEditADComment',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Comments: $("#txtComment").val(),
            TYPE: "AD",
            IsActive: $('#active').is(':checked') ? 1 : 0,
            editUserCode: editUserCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/ADComment/ADComment?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtComment").focus();

        }
    });

}
