const { SSMClient, GetParameterCommand, PutParameterCommand } = require("@aws-sdk/client-ssm");

const ssm = new SSMClient({});

exports.handler = async (event) => {

    console.log("Incoming Event:", JSON.stringify(event));

    try {

        const body = JSON.parse(event.body);

        const parameterName = body.parameterName;
        const value = body.value;

        console.log("Parameter Name:", parameterName);

        if (value === undefined || value === null) {

            const response = await ssm.send(
                new GetParameterCommand({
                    Name: parameterName,
                    WithDecryption: true
                })
            );

            return {
                statusCode: 200,
                body: JSON.stringify({
                    parameterName,
                    value: response.Parameter.Value
                })
            };
        }

        await ssm.send(
            new PutParameterCommand({
                Name: parameterName,
                Value: value,
                Type: "String",
                Overwrite: true
            })
        );

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Parameter updated"
            })
        };

    } catch (error) {

        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message
            })
        };
    }
};