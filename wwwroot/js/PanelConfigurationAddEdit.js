let ClientName;
let editUserCode;
let tableData = [];
let editingSrNo = null;


// ======================================================
// DOCUMENT READY
// ======================================================
$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");
    const params = new URLSearchParams(window.location.search);

    const srNo = params.get("id");
    const client = params.get("client");
    const panelModel = params.get("panelModel");
    const panelType = params.get("panelType");
    const panelid = params.get("panelid");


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

    debugger
    if (editUserCode == "" || editUserCode == null) {
        // Enable fields
        $("#clientDropdown").prop("disabled", false);
        $("#panelModelDropdown").prop("disabled", false);
        $("#panelTypeDropdown").prop("disabled", false);
    }
    else {
        // Disable fields
        $("#clientDropdown").prop("disabled", true);
        $("#panelModelDropdown").prop("disabled", true);
        $("#panelTypeDropdown").prop("disabled", true);

    }

    loadPanelId();
    loadPanelModel();
    loadPanelType();
    loadBranchCode();
});


// ======================================================
// CLIENT CHANGE
// ======================================================
$("#clientDropdown").change(function () {

    sessionStorage.setItem(
        "selectedClient",
        $(this).val()
    );
    loadPanelId();
    loadPanelModel();
    loadPanelType();
    loadBranchCode();
});


// ======================================================
// SAVE BUTTON
// ======================================================
$("#saveBtn").click(function () {

    AddEditPanelConfiguration();

});

// ======================================================
// Branch Code
// ======================================================
$("#branchCodeDropdown").change(function () {

    var branchCode = $(this).val();

    if (!branchCode) {
        $("#txtSiteName").val("");
        return;
    }

    $.ajax({
        url: "/PanelConfiguration/GetPanelIDByBranchCode",
        type: "GET",
        data: {
            branchCode: branchCode
        },
        success: function (response) {

            if (response && response.length > 0) {

                $("#txtSiteName").val(response[0].siteName);

            } else {

                $("#txtSiteName").val("");
            }
        },
        error: function (xhr, status, error) {

            console.log(error);
            alert("Unable to load Site Name.");
        }
    });
});


// ======================================================
// CANCEL BUTTON
// ======================================================
$("#cancelBtn").click(function () {

    window.location.href =
        "/PanelConfiguration/PanelConfiguration?t=" +
        new Date().getTime();

});


// ======================================================
// NEW BUTTON
// ======================================================
$("#newBtn").click(function () {

    $("#txtAlarmCode").val("");
    $("#txtAlarmName").val("");
    $("#txtDescription").val("");
    $("#txtCameraNo").val("");

    $("#divChildElement").css("display", "block");

});


// ======================================================
// SHOW BUTTON
// ======================================================
$("#showBtn").click(function () {

    let clientCode = $("#clientDropdown").val();

    let panelModel = $("#panelModelDropdown option:selected").text();

    let panelType = $("#panelTypeDropdown").val();

    let PanelID = $("#PanelIdDropdown").val();

    $("#divChildElement").css("display", "none");

    LoadShowList(clientCode, panelModel, panelType, PanelID);

});


// ======================================================
// LOAD PANEL MODEL
// ======================================================
function loadPanelModel() {

    $.ajax({
        url: "/PanelConfiguration/GetListPanelModelPanelConfiguration",
        type: "GET",

        success: function (response) {

            var ddl = $("#panelModelDropdown");

            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $("<option>", {
                        value: item.panelmodel,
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


// ======================================================
// LOAD PANEL TYPE
// ======================================================
function loadPanelType() {

    $.ajax({
        url: "/PanelConfiguration/GetListPanelTypePanelConfiguration",
        type: "GET",

        success: function (response) {

            var ddl = $("#panelTypeDropdown");

            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $("<option>", {
                        value: item.code,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load panel type.");
        }
    });
}


// ======================================================
// LOAD BRANCH CODE
// ======================================================
function loadBranchCode() {

    $.ajax({
        url: "/PanelConfiguration/LoadBranchComboAsClient",
        type: "GET",
        data: {
            clientCode: $("#clientDropdown").val()  
        },
        success: function (response) {

            var ddl = $("#branchCodeDropdown");

            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $("<option>", {
                        value: item.branchcode,
                        text: item.branchcode
                    })
                );
            });
            $("#branchCodeDropdown").trigger("change");

        },
        error: function () {
            alert("Unable to load panel type.");
        }
    });
}

// ======================================================
// LOAD Panel ID
// ======================================================
function loadPanelId() {

    $.ajax({
        url: "/PanelConfiguration/LoadPanelIDComboAsClient",
        type: "GET",
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (response) {

            var ddl = $("#PanelIdDropdown");

            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append(
                    $("<option>", {
                        value: item.panelid,
                        text: item.panelid
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load panel type.");
        }
    });
}

// ======================================================
// LOAD DATATABLE
// ======================================================
function LoadShowList(clientCode, panelModel, panelType, PanelID) {

    let table = $("#PanelConfigTable").DataTable();

    $.ajax({

        url: "/PanelConfiguration/GetShowPanelConfiguration?t=" + new Date().getTime(),
        type: "GET",
        data: {
            clientCode: clientCode,
            panelModel: panelModel,
            panelType: panelType,
            PanelID: PanelID
        },
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        // --------------------------------------------------
        // BEFORE SEND
        // --------------------------------------------------
        beforeSend: function () {

            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search("").draw();
        },


        // --------------------------------------------------
        // SUCCESS
        // --------------------------------------------------
        success: function (response) {

            tableData = response;

            if (!response || response.length === 0) {

                table.clear().draw();

                return;
            }


            let rows = response.map(function (item) {

                return [
                    item.alarmcode,
                    item.alarmname,
                    item.alarmdesc,
                    item.camerano,
                    getAlarmTypeText(item.alarmtype),
                    getYesNoText(item.iscritical),
                    getYesNoText(item.ismotion),
                    getYesNoText(item.sendmail),

                    // Edit
                    '<button type="button" ' + 'class="btn btn-sm btn-primary" ' + 'onclick="Update(' + item.srno + ')">' + '<b>Edit</b>' + '</button>'
                ];
            });


            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },


        // --------------------------------------------------
        // ERROR
        // --------------------------------------------------
        error: function () {

            alert("Error loading data");

        },


        // --------------------------------------------------
        // COMPLETE
        // --------------------------------------------------
        complete: function () {

            $("#pageLoader").hide();

        }

    });

}


// ======================================================
// ALARM TYPE TEXT
// ======================================================
function getAlarmTypeText(value) {

    return value == "V"
        ? "Video Required"
        : "Notification";

}


// ======================================================
// YES / NO TEXT
// ======================================================
function getYesNoText(value) {

    return value == 1
        ? "Yes"
        : "No";

}


// ======================================================
// EDIT ROW
// ======================================================
function Update(srno) {

    let table = $("#PanelConfigTable").DataTable();

    // Find record from original API data
    let item = tableData.find(function (x) {

        return String(x.srno) === String(srno);

    });


    if (!item) {

        alert("Record not found.");

        return;
    }


    editingSrNo = srno;


    // Find DataTable row
    let row = table.rows().indexes().filter(function (index) {

        let rowData = table.row(index).data();

        return rowData &&
            String(tableData[index]?.srno) === String(srno);

    });


    // Safer method: search all DataTable rows
    let rowIndex = -1;

    table.rows().every(function () {

        let data = this.data();

        if (data) {

            let code = data[0];

            if (String(code) === String(item.alarmcode)) {

                rowIndex = this.index();

            }

        }

    });


    if (rowIndex === -1) {

        alert("Unable to find row.");

        return;
    }


    let rowNode = table.row(rowIndex).node();

    let cells = $(rowNode).find("td");


    // ==================================================
    // ALARM CODE
    // ==================================================
    $(cells[0]).html(
        '<input type="text" ' +
        'class="form-control form-control-sm editAlarmCode" ' +
        'value="' + escapeHtml(item.alarmcode) + '">'
    );


    // ==================================================
    // ALARM NAME
    // ==================================================
    $(cells[1]).html(
        '<input type="text" ' +
        'class="form-control form-control-sm editAlarmName" ' +
        'value="' + escapeHtml(item.alarmname) + '">'
    );


    // ==================================================
    // DESCRIPTION
    // ==================================================
    $(cells[2]).html(
        '<input type="text" ' +
        'class="form-control form-control-sm editAlarmDesc" ' +
        'value="' + escapeHtml(item.alarmdesc) + '">'
    );


    // ==================================================
    // CAMERA NUMBER
    // ==================================================
    $(cells[3]).html(
        '<input type="text" ' +
        'class="form-control form-control-sm editCameraNumber" ' +
        'value="' + escapeHtml(item.cameranumber) + '">'
    );


    // ==================================================
    // ALARM TYPE DROPDOWN
    // ==================================================
    $(cells[4]).html(

        '<select class="form-select form-select-sm editAlarmType">' +

        '<option value="V" ' +
        (item.alarmtype == "V" ? "selected" : "") +
        '>Video Required</option>' +

        '<option value="N" ' +
        (item.alarmtype == "N" ? "selected" : "") +
        '>Notification</option>' +

        '</select>'

    );


    // ==================================================
    // IS CRITICAL DROPDOWN
    // ==================================================
    $(cells[5]).html(

        '<select class="form-select form-select-sm editIsCritical">' +

        '<option value="1" ' +
        (item.iscritical == 1 ? "selected" : "") +
        '>Yes</option>' +

        '<option value="0" ' +
        (item.iscritical == 0 ? "selected" : "") +
        '>No</option>' +

        '</select>'

    );


    // ==================================================
    // IS MOTION DROPDOWN
    // ==================================================
    $(cells[6]).html(

        '<select class="form-select form-select-sm editIsMotion">' +

        '<option value="1" ' +
        (item.ismotion == 1 ? "selected" : "") +
        '>Yes</option>' +

        '<option value="0" ' +
        (item.ismotion == 0 ? "selected" : "") +
        '>No</option>' +

        '</select>'

    );


    // ==================================================
    // SEND MAIL DROPDOWN
    // ==================================================
    $(cells[7]).html(

        '<select class="form-select form-select-sm editSendMail">' +

        '<option value="1" ' + (item.sendmail == 1 ? "selected" : "") + '>Yes</option>' +

        '<option value="0" ' + (item.sendmail == 0 ? "selected" : "") + '>No</option>' +

        '</select>'

    );


    // ==================================================
    // ACTION BUTTON
    // ==================================================
    $(cells[8]).html(

        '<button type="button" ' + 'class="btn btn-sm btn-success me-1" ' + 'onclick="SaveRow(' + srno + ')">' + '<b>Update</b>' + '</button>'
    );

}


// ======================================================
// SAVE EDITED ROW
// ======================================================
function SaveRow(srno) {

    let table = $("#PanelConfigTable").DataTable();

    let rowIndex = -1;

    table.rows().every(function () {

        let data = this.data();

        if (data && String(data[0]) === String(
            tableData.find(x =>
                String(x.srno) === String(srno)
            )?.alarmcode
        )) {

            rowIndex = this.index();

        }

    });


    if (rowIndex === -1) {

        alert("Row not found.");

        return;
    }


    let rowNode = table.row(rowIndex).node();


    // ==================================================
    // GET VALUES
    // ==================================================
    let alarmCode = $(rowNode).find(".editAlarmCode").val();

    let alarmName = $(rowNode).find(".editAlarmName").val();

    let alarmDesc = $(rowNode).find(".editAlarmDesc").val();

    let cameraNumber = $(rowNode).find(".editCameraNumber").val();

    let alarmType = $(rowNode).find(".editAlarmType").val();

    let isCritical = $(rowNode).find(".editIsCritical").val();

    let isMotion = $(rowNode).find(".editIsMotion").val();

    let sendMail = $(rowNode).find(".editSendMail").val();


    // ==================================================
    // VALIDATION
    // ==================================================
    if (alarmCode == "") {

        alert("Please enter Alarm Code.");

        return;
    }

    if (alarmName == "") {

        alert("Please enter Alarm Name.");

        return;
    }


    // ==================================================
    // AJAX UPDATE
    // ==================================================
    $.ajax({

        url: "/PanelConfiguration/UpdatePanelConfiguration",

        type: "POST",

        data: {
            SrNo: srno,
            AlarmCode: alarmCode,
            AlarmName: alarmName,
            AlarmDesc: alarmDesc,
            CameraNumber: cameraNumber,
            AlarmType: alarmType,
            IsCritical: isCritical,
            IsMotion: isMotion,
            SendMail: sendMail
        },


        success: function (res) {

            if (res.success) {

                alert(res.message);

                // Reload table
                let clientCode = $("#clientDropdown").val();

                let panelModel = $("#panelModelDropdown option:selected").text();

                let panelType = $("#panelTypeDropdown").val();

                LoadShowList(
                    clientCode,
                    panelModel,
                    panelType
                );

                editingSrNo = null;

            }
            else {

                alert(res.message);

            }

        },

        error: function (xhr) {
            alert("Error updating record.");
        }
    });
}


// ======================================================
// HTML ESCAPE
// ======================================================
function escapeHtml(value) {

    if (value == null) {

        return "";

    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ======================================================
// EXCEL EXPORT
// ======================================================
$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {

        alert("No data available.");

        return;
    }


    const btn = $(this);

    const originalHtml = btn.html();


    btn.prop("disabled", true);

    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);


    setTimeout(function () {

        const excelData = tableData.map(function (item) {

            return {

                "Alarm Code":
                    String(item.alarmcode ?? ""),

                "Alarm Name":
                    String(item.alarmname ?? ""),

                "Description":
                    String(item.alarmdesc ?? ""),

                "Camera No":
                    String(item.cameranumber ?? ""),

                "Alarm Type":
                    item.alarmtype == "V"
                        ? "Video Required"
                        : "Notification",

                "Is Critical":
                    item.iscritical == 1
                        ? "Yes"
                        : "No",

                "Is Motion":
                    item.ismotion == 1
                        ? "Yes"
                        : "No",

                "Notify Email":
                    item.sendmail == 1
                        ? "Yes"
                        : "No"

            };

        });


        const worksheet = XLSX.utils.json_to_sheet(excelData);


        Object.keys(worksheet).forEach(function (cell) {

            if (cell.startsWith("!")) {

                return;

            }

            worksheet[cell].t = "s";

        });


        const workbook =
            XLSX.utils.book_new();


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Zone Configuration Data List"
        );


        XLSX.writeFile(
            workbook,
            "PanelConfigurationData_" +
            new Date().toISOString().split("T")[0] +
            ".xlsx"
        );


        btn.prop("disabled", false);

        btn.html(originalHtml);

    }, 300);

});


// ======================================================
// LOAD CODE WISE DATA
// ======================================================
function loadData(editUserCode) {

    $.ajax({

        url: "/ADComment/GetADCommentData",

        type: "GET",

        data: {
            code: editUserCode
        },

        success: function (res) {

            if (!res || res.length === 0) {

                return;
            }

            $("#txtComment").val(
                res[0].comments
            );


            $(
                "input[name='activate'][value='" +
                res[0].isactive +
                "']"
            ).prop("checked", true);

        }

    });

}


// ======================================================
// SAVE AND UPDATE
// ======================================================
function AddEditPanelConfiguration() {

    var AlarmCode =
        $("#txtAlarmCode").val();


    if (AlarmCode == "") {

        alert("Please Enter Alarm Code.");

        $("#txtAlarmCode").focus();

        return;
    }


    editUserCode =
        sessionStorage.getItem("EditUserCode");


    $.ajax({

        url: "/PanelConfiguration/AddEditPanelConfiguration",

        type: "POST",

        cache: false,

        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data: {
            client: $("#clientDropdown").val(),
            panelModel: $("#panelModelDropdown").val(),
            panelType: $("#panelTypeDropdown").val(),
            AlarmCode: $("#txtAlarmCode").val(),
            AlarmName: $("#txtAlarmName").val(),
            Description: $("#txtDescription").val(),
            CameraNo: $("#txtCameraNo").val(),
            alarmType: $("#alarmTypeDropdown").val(),
            isCritical: $("#isCriticalDropdown").val(),
            isMotion: $("#isMotionDropdown").val(),
            notifyEmail: $("#notifyEmailDropdown").val(),
            editUserCode: editUserCode
        },


        success: function (res) {

            if (res.success) {

                alert(res.message);

                window.location.href =
                    "/PanelConfiguration/PanelConfiguration?t=" +
                    new Date().getTime();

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