let table;
let ClientName;
let imageList = [];
let currentImageIndex = 0;
let pageGroupStart = 0;
const pageSize = 10;
let isAutoPlay = false;
let autoPlayInterval = null;
let selectedTabValue = null;
let MultiSingle = null;
let editUserCode
let typeid;
let siteid;

$(document).ready(function () {
    editUserCode = sessionStorage.getItem("EditUserCode");
    const params = new URLSearchParams(window.location.search);
    const client = params.get("client");
    const atm = params.get("atm");
    const site = params.get("site");
    const type = params.get("type");
    const sitename = params.get("sitename");
    const typename = params.get("typename");
    typeid = type;
    siteid = site;

    $("#cmbClientMaster").val(client);
    $("#cmbBranch").val(atm);
    $("#ddlSites").val(sitename);
    $("#ddlType").val(typename);

    if (editUserCode) {
        $("#cmbClientMaster").prop("disabled", true);
        $("#cmbBranch").prop("disabled", true);
        $("#ddlSites").prop("disabled", true);
        $("#ddlType").prop("disabled", true);
        GetData(editUserCode);
    } else {
        editUserCode = 0
        $("#cmbClientMaster").prop("disabled", false);
        $("#cmbBranch").prop("disabled", false);
        $("#ddlSites").prop("disabled", false);
        $("#ddlType").prop("disabled", false);
    }

    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#cmbClientMaster").val(savedClient);
    }

    LoadBranchAsClientwise($("#cmbClientMaster").val());
    LoadSiteComboAsClient($("#cmbClientMaster").val());
    LoadEscalationType();
});
function LoadBranchAsClientwise(cmb) {
    $.ajax({
        url: "/EscalationMatrix/LoadBranchAsClientwise",
        type: "GET",
        data: {
            Client_site: cmb,
        },
        success: function (response) {
            var ddl = $("#cmbBranch");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.branchcode
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load ATM.");
        }
    });
}

$("#cmbClientMaster").on("change click", function () {
    if ($(this).attr("id") === "cmbClientMaster") {
        sessionStorage.setItem("selectedClient", $(this).val());
    }
    LoadBranchAsClientwise($("#cmbClientMaster").val());
    LoadSiteComboAsClient($("#cmbClientMaster").val());
});



function LoadSiteComboAsClient(cmb) {
    $.ajax({
        url: "/EscalationMatrix/LoadSiteComboAsClient",
        type: "GET",
        data: {
            Client_site: cmb,
        },
        success: function (response) {
            var ddl = $("#ddlSites");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.sitename
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Site.");
        }
    });
}

function LoadEscalationType() {
    $.ajax({
        url: "/EscalationMatrix/LoadEscalationType",
        type: "GET",
        success: function (response) {
            var ddl = $("#ddlType");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.type
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Type.");
        }
    });
}

// Save Edit Button Click
$("#saveBtn").click(function () {
    save();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/EscalationMatrix/EscalationMatrix?t=" + new Date().getTime();
});

function GetData(srNo) {
    $.ajax({
        url: "/EscalationMatrix/getEscalationData",
        type: "GET",
        data: {
            SrNo: srNo
        },
        success: function (res) {
            $("#Name").val(res[0].escalationname);
            $("#Designation").val(res[0].designation);
            $("#SMS").val(res[0].sms);
            $("#Mobile").val(res[0].mobile);
            $("#Landline").val(res[0].landline);
            $("#Email").val(res[0].email);
            $("#EscalationEmail").val(res[0].escemail);
            $("#Priority").val(res[0].priority);
            $("#Duration").val(res[0].duration);
            $("#RepeatInterval").val(res[0].interval)
        },
        error: function (xhr, status, error) {
            alert("Unable to get data.");
            console.log(error);
        }
    });
}

function save() {
    $.ajax({
        url: '/EscalationMatrix/InsertEscalation',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            CODE: editUserCode,
            ClientName: $("#cmbClientMaster").val(),
            PanelSrNo: $("#ddlSites").val(),
            Type: $("#ddlType").val(),
            Name: $("#Name").val(),
            Designation: $("#Designation").val(),
            SMS: $("#SMS").val(),
            Mobile: $("#Mobile").val(),
            Landline: $("#Landline").val(),
            Email: $("#Email").val(),
            EscalationEmail: $("#EscalationEmail").val(),
            Priority: $("#Priority").val(),
            Duration: $("#Duration").val(),
            RepeatInterval: $("#RepeatInterval").val()
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/EscalationMatrix/EscalationMatrix?t=" + new Date().getTime();
            } else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
        }
    });
}