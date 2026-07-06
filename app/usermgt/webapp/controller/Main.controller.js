// sap.ui.define([
//     "sap/ui/core/mvc/Controller"
// ], (Controller) => {
//     "use strict";

//     return Controller.extend("my.user.usermgt.controller.Main", {
//         onInit() {
//         }
//     });
// });

sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/SelectDialog",
    "sap/m/StandardListItem",
    "sap/m/MessageToast"
], function (
    Controller,
    Filter,
    FilterOperator,
    JSONModel,
    SelectDialog,
    StandardListItem,
    MessageToast
) {
    "use strict";

    return Controller.extend("my.user.usermgt.controller.Main", {

        onEmailValueHelp: function () {
            this._openValueHelp("email", "emailFilter", "Select Email");
        },

        onFirstNameValueHelp: function () {
            this._openValueHelp("firstName", "firstNameFilter", "Select First Name");
        },

        onLastNameValueHelp: function () {
            this._openValueHelp("lastName", "lastNameFilter", "Select Last Name");
        },

        _openValueHelp: function (sFieldName, sInputId, sTitle) {
            var oView = this.getView();
            var oModel = oView.getModel();
            var oInput = this.byId(sInputId);

            if (!oModel) {
                MessageToast.show("OData model not found");
                return;
            }

            oModel.read("/UserManagement", {
                urlParameters: {
                    "$select": sFieldName
                },

                success: function (oData) {
                    var aData = oData.results || [];
                    var aUniqueValues = this._getUniqueValues(aData, sFieldName);

                    var oVHModel = new JSONModel({
                        values: aUniqueValues
                    });

                    var oDialog = new SelectDialog({
                        title: sTitle,
                        noDataText: "No data found",

                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oBinding = oEvent.getSource().getBinding("items");

                            if (sValue) {
                                oBinding.filter([
                                    new Filter("value", FilterOperator.Contains, sValue)
                                ]);
                            } else {
                                oBinding.filter([]);
                            }
                        },

                        confirm: function (oEvent) {
                            var oSelectedItem = oEvent.getParameter("selectedItem");

                            if (oSelectedItem) {
                                oInput.setValue(oSelectedItem.getTitle());

                                var oSmartTable = oView.byId("userSmartTable");
                                if (oSmartTable) {
                                    oSmartTable.rebindTable();
                                }
                            }
                        },

                        afterClose: function () {
                            oDialog.destroy();
                        }
                    });

                    oDialog.setModel(oVHModel, "vh");

                    oDialog.bindAggregation("items", {
                        path: "vh>/values",
                        template: new StandardListItem({
                            title: "{vh>value}"
                        })
                    });

                    oView.addDependent(oDialog);
                    oDialog.open();

                }.bind(this),

                error: function () {
                    MessageToast.show("Failed to load value help data");
                }
            });
        },

        _getUniqueValues: function (aData, sFieldName) {
            var oUniqueMap = {};
            var aUniqueValues = [];

            aData.forEach(function (oItem) {
                var sValue = oItem[sFieldName];

                if (sValue && !oUniqueMap[sValue]) {
                    oUniqueMap[sValue] = true;

                    aUniqueValues.push({
                        value: sValue
                    });
                }
            });

            return aUniqueValues;
        },

        onBeforeRebindTable: function (oEvent) {
            var mBindingParams = oEvent.getParameter("bindingParams");
            var aFilters = mBindingParams.filters;

            var sEmail = this.byId("emailFilter").getValue();
            var sFirstName = this.byId("firstNameFilter").getValue();
            var sLastName = this.byId("lastNameFilter").getValue();

            if (sEmail) {
                aFilters.push(new Filter("email", FilterOperator.EQ, sEmail));
            }

            if (sFirstName) {
                aFilters.push(new Filter("firstName", FilterOperator.EQ, sFirstName));
            }

            if (sLastName) {
                aFilters.push(new Filter("lastName", FilterOperator.EQ, sLastName));
            }
        },

        onRowPress: function (oEvent) {

            //routing occurs here so creating one more view and controller for the details page. it has to navigate to another view
            // go to manifest.json and add the routing configuration for the details page and then create a new view and controller for the details page
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var sPath = oContext.getPath();
            var oData = this.getView().getModel().getProperty(sPath);
            console.log("Selected Data:", oData);
            this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                ID: oData.ID,
                email: oData.email
            });
        },
        onCreatePress: function () {
            // Navigate to the create view
            console.log("Navigating to Create View");
            this.getOwnerComponent().getRouter().navTo("Create");
        }

    });
});

