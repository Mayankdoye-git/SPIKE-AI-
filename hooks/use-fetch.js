import { useState } from "react";
import { toast } from "sonner";

const useFetch = (cb) => {
    const [loading, setLoading] = useState(false); // Changed from null to false
    const [error, setError] = useState(null);
    const [data, setData] = useState(undefined);

    const fn = async (...args) => {
        setLoading(true);
        setError(null);

        try {
            const response = await cb(...args); // Fixed typo: respnse -> response
            setData(response);
            setError(null);
        } catch (error) {
            setError(error);
            toast.error(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return { loading, error, data, fn, setData };
}

export default useFetch;