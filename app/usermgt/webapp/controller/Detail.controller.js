sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/odata/v2/ODataModel",
    "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, ODataModel,Filter, FilterOperator,JSONModel, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("my.user.usermgt.controller.Detail", {

        onInit: function () {

            console.log("Navigating");

            var oViewModel = new sap.ui.model.json.JSONModel({
                editMode: false
            });

            this.getView().setModel(oViewModel, "viewModel");

            this.getOwnerComponent()
                .getRouter()
                .getRoute("RouteDetail")
                .attachPatternMatched(this._onRouteMatched, this);
        },
        _onRouteMatched: function (oEvent) {
            var oArgs = oEvent.getParameters();
            console.log("Route Matched", oArgs);
            var sEmail = oArgs.arguments.email;
            var sID = oArgs.arguments.ID;
            console.log("ID from route:", sID);
            var oModel = new ODataModel("/odata/v2/user/");
           var spath = "/UserManagement(ID=guid'" + sID + "',email='" + sEmail + "')";
            this.getView().bindElement({
                path: spath,
                parameters: {
                    $expand: "customerProjects,supplierProjects"// Expand to get items
                }
            });
             // Store path for later use in save
              this.getView()
        .getModel()
        .refresh(true);
            this._sPath = spath;

              var oModel = this.getView().getModel();
  var sPath1 = "/CustomerProjects";
  var sPath2 = "/SupplierProjects";
  var oContext = this.getView().getBindingContext();

                   var sCustomerId = oContext.getProperty("customerId");
                   var sSupplierId = oContext.getProperty("supplierId");

            
var aFilters = [
    new Filter("customerId", FilterOperator.EQ, sCustomerId)
];
var aFilters1 = [
    new Filter("supplierId", FilterOperator.EQ, sSupplierId)
];

  oModel.read(sPath1, {
      filters: aFilters,
      success: function (oData) {
          var iModel = new JSONModel();
          iModel.setData(oData);
          this.getView().setModel(iModel,"kal");

      }.bind(this),
      error: function (oError) {
           console.error("Error reading items:", oError);
                    if (oError.responseText) {
                        console.error("Response:", oError.responseText);
                    }
                    MessageBox.error("Failed to load sales order items");
      }.bind(this)

});

oModel.read(sPath2, {
      filters: aFilters1,
      success: function (oData) {
          var iModel = new JSONModel();
          iModel.setData(oData);
          this.getView().setModel(iModel,"kal1");

      }.bind(this),
      error: function (oError) {
           console.error("Error reading items:", oError);
                    if (oError.responseText) {
                        console.error("Response:", oError.responseText);
                    }
                    MessageBox.error("Failed to load sales order items");
      }.bind(this)

});

        },
        onEdit: function () {

            console.log("Edit button pressed");
            this.getView()
                .getModel("viewModel")
                .setProperty("/editMode", true);
        },
        onSave: function () {

            var oModel = this.getView().getModel();
            var oContext = this.getView().getBindingContext();

            var oHeaderData = {
                ID: oContext.getProperty("ID"),
                SalesOrderNo: oContext.getProperty("SalesOrderNo"),
                VersionNo: oContext.getProperty("VersionNo"),
                Status: oContext.getProperty("Status"),

                CustomerId: this.byId("_IDGenInput7").getValue(),
                CustomerName: this.byId("_IDGenInput8").getValue(),
                Factory: this.byId("_IDGenInput9").getValue(),
                Currency: this.byId("_IDGenInput10").getValue(),
                TotalAmount: this.byId("_IDGenInput11").getValue(),
                RequestedDate: formatDate(
                    this.byId("_IDGenDatePicker3").getDateValue()
                ),
                OrderDate: formatDate(
                    this.byId("_IDGenDatePicker2").getDateValue()
                ),

            };

            var aItems = this.byId("_IDGenTable2")
                .getItems()
                .map(function (oItem) {

                    var aCells = oItem.getCells();

                    return {
                        ID: oItem.getBindingContext().getProperty("ID"),
                        ItemNo: aCells[0].getValue(),
                        MaterialNo: aCells[1].getValue(),
                        MaterialDescription: aCells[2].getValue(),
                        Quantity: aCells[3].getValue(),
                        UnitPrice: aCells[4].getValue(),
                        NetAmount: aCells[5].getValue()
                    };
                });

            oHeaderData.Items = aItems;

            console.log("PAYLOAD:", oHeaderData);

            oModel.update(this._sPath, oHeaderData, {
                success: function (oData) {

                    console.log("Updated Data:", oData);

                    sap.m.MessageToast.show("Updated Successfully");

                    this.getView()
                        .getModel("viewModel")
                        .setProperty("/editMode", false);

                    this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                        ID: oData.ID,
                        VersionNo: oData.VersionNo,
                        SalesOrderNo: oData.SalesOrderNo
                    }, true // replace history
                    );

                }.bind(this),
                error: function (oError) {
                    console.error(oError);
                    sap.m.MessageToast.show("Update Failed");
                }
            });
        },
        onDelete: function (oEvent) {

            var oContext = oEvent.getSource().getBindingContext();

            var sPath = oContext.getPath();

            console.log("Delete Path:", sPath);

            sap.m.MessageBox.confirm(
                "Are you sure you want to delete this record?",
                {
                    onClose: function (sAction) {

                        if (sAction === sap.m.MessageBox.Action.OK) {

                            this.getView().getModel().remove(sPath, {

                                success: function () {

                                    sap.m.MessageToast.show(
                                        "Deleted Successfully"
                                    );


                                    this.getView()
                                        .getModel()
                                        .refresh(true);
                                    this.getOwnerComponent().getRouter().navTo(
                                        "RouteSO",
                                        {},
                                        true
                                    );

                                }.bind(this),

                                error: function (oError) {

                                    console.error(oError);

                                    sap.m.MessageToast.show(
                                        "Delete Failed"
                                    );
                                }
                            });
                        }

                    }.bind(this)
                }
            );
        }
    });
    function formatDate(oDate) {
        if (!oDate) return null;

        const d = new Date(oDate);

        return d.toISOString().split("T")[0];
    }
});