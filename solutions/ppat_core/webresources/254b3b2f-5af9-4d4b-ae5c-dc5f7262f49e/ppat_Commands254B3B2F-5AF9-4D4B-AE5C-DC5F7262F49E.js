window.PPAT ??= {};

window.PPAT.Commands = {
  async isEnabled(setting) {
    if (!setting) {
      return true;
    }

    try {
      const result = await Xrm.WebApi.online.execute({
        DefinitionSchemaName: setting,
        getMetadata() {
          return {
            boundParameter: null,
            operationName: "RetrieveEnvironmentVariableValue",
            operationType: 1,
            parameterTypes: {
              DefinitionSchemaName: {
                typeName: "Edm.String",
                structuralProperty: 1
              }
            }
          };
        }
      });
      const value = (await result.json()).Value;
      return result.ok && ["yes", "true", "1"].includes(String(value).toLowerCase());
    } catch {
      return false;
    }
  },

  async canExecute(primaryControl, column, ready, setting) {
    if (
      !primaryControl ||
      primaryControl.ui.getFormType() !== 2 ||
      Xrm.Utility.getGlobalContext().client.getClientState() !== "Online"
    ) {
      return false;
    }
    const value = primaryControl.getAttribute(column)?.getValue();
    return (
      (value === null || value === Number(ready)) &&
      (await window.PPAT.Commands.isEnabled(setting))
    );
  },

  async executeStatusAction(
    primaryControl,
    column,
    ready,
    pending,
    success,
    message,
    setting,
    requestedOnColumn
  ) {
    const entity = primaryControl.data.entity;
    const recordId = entity.getId().replace(/[{}]/g, "");
    if (!recordId || primaryControl.data.getIsDirty()) {
      await Xrm.Navigation.openAlertDialog({ text: "Save the record before continuing." });
      return;
    }
    if (!(await window.PPAT.Commands.isEnabled(setting))) {
      await Xrm.Navigation.openAlertDialog({ text: "This integration is not enabled." });
      return;
    }

    const table = entity.getEntityName();
    let resultMessage = "";
    let requestStarted = false;
    Xrm.Utility.showProgressIndicator(message);
    try {
      const current = await Xrm.WebApi.retrieveRecord(table, recordId, `?$select=${column}`);
      if (current[column] !== null && current[column] !== Number(ready)) {
        resultMessage = "This action has already been requested. Refresh to see its current status.";
      } else {
        const update = { [column]: Number(pending) };
        if (requestedOnColumn) {
          update[requestedOnColumn] = new Date().toISOString();
        }
        await Xrm.WebApi.updateRecord(table, recordId, update);
        requestStarted = true;
        const deadline = Date.now() + 30000;
        let status = Number(pending);
        while (Date.now() < deadline && status === Number(pending)) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          const row = await Xrm.WebApi.retrieveRecord(table, recordId, `?$select=${column}`);
          status = row[column];
        }
        if (status === Number(pending)) {
          resultMessage = "Still processing. Refresh the record later.";
        } else if (status !== Number(success)) {
          resultMessage = "The action did not complete successfully. Check the execution details.";
        }
      }
      await primaryControl.data.refresh(false);
    } catch {
      resultMessage = requestStarted
        ? "Unable to confirm the result. Check the record before retrying."
        : "Unable to confirm that the request was submitted. Refresh the record before retrying.";
    } finally {
      Xrm.Utility.closeProgressIndicator();
      primaryControl.ui.refreshRibbon();
    }
    if (resultMessage) {
      await Xrm.Navigation.openAlertDialog({ text: resultMessage });
    }
  }
};
