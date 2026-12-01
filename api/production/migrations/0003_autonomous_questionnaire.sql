-- Update the existing service and contract questionnaire, without inserting new sample data.
UPDATE prod_catalog SET payload=json_set(payload,'$.fields',json_array('Nombre de personnes')) WHERE id='JL-01';
UPDATE prod_contract_refs SET payload=json_set(payload,'$.fields',json_array('Nombre de personnes')) WHERE id='JL-01';
