import axios from "axios";
const BASE_URL = "https://api.themoviedb.org/3";
const api_key = process.env.REACT_APP_API_KEY;

const getPopularTvShows = async (page) => {
    const response = await axios.get(BASE_URL + "/tv/popular", {
        params: {
            api_key: api_key,
            page: page,
        },
    });
    return response;
};

const getOnAirTvShows = async (page) => {
    const response = await axios.get(BASE_URL + "/tv/on_the_air", {
        params: {
            api_key: api_key,
            page: page,
        },
    });
    return response;
};

const getTvDetails = async (id) => {
    const response = await axios.get(BASE_URL + "/tv/" + id, {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getTvCredits = async (id) => {
    const response = await axios.get(BASE_URL + "/tv/" + id + "/credits", {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getTvVideos = async (id) => {
    const response = await axios.get(BASE_URL + "/tv/" + id + "/videos", {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getTvImages = async (id) => {
    const response = await axios.get(BASE_URL + "/tv/" + id + "/images", {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getSimilarTv = async (id) => {
    const response = await axios.get(BASE_URL + "/tv/" + id + "/similar", {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getTvGenres = async () => {
    const response = await axios.get(BASE_URL + "/genre/tv/list", {
        params: {
            api_key: api_key,
        },
    });
    return response;
};

const getTvByGenre = async (genreId, page) => {
    const response = await axios.get(BASE_URL + "/discover/tv", {
        params: {
            api_key: api_key,
            with_genres: genreId,
            page: page,
        },
    });
    return response;
};

const getSeasonsDetails = async (id, season_no) => {
    const response = await axios.get(BASE_URL + "/tv/" + id + "/season/" + season_no, {
        params: {
            api_key: api_key,
        },
    });

    return response;
};

export {
    getPopularTvShows,
    getOnAirTvShows,
    getTvDetails,
    getTvCredits,
    getTvVideos,
    getTvImages,
    getSimilarTv,
    getTvGenres,
    getTvByGenre,
    getSeasonsDetails,
};
