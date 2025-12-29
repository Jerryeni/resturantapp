import { LandingLayout } from "components/layout/LandingLayout";
import LandingPage from "../src/components/landing-page";
import CssBaseline from "@mui/material/CssBaseline";
import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setConfigData, setLandingPageData } from "redux/slices/configData";
import Router from "next/router";
import SEO from "../src/components/seo";
import useGetLandingPage from "../src/api-manage/hooks/react-query/useGetLandingPage";
import { useGetConfigData } from "../src/api-manage/hooks/useGetConfigData";

const Root = (props) => {
	const { configData: ssrConfigData, landingPageData: ssrLandingPageData } = props;
	const { data: landingPageData, refetch } = useGetLandingPage();
	const dispatch = useDispatch();
	const { data: configData, refetch: configRefetch } = useGetConfigData();
	
	useEffect(() => {
		// Only refetch if SSR data is not available
		if (!ssrConfigData) {
			configRefetch();
		}
		if (!ssrLandingPageData) {
			refetch();
		}
	}, []);
	
	useEffect(() => {
		const dataToUse = landingPageData || ssrLandingPageData;
		const configToUse = configData || ssrConfigData;
		
		if (dataToUse) {
			dispatch(setLandingPageData(dataToUse));
		}
		
		if (configToUse) {
			if (configToUse.length === 0) {
				Router.push("/404");
			} else if (configToUse?.maintenance_mode) {
				Router.push("/maintainance");
			} else {
				dispatch(setConfigData(configToUse));
			}
		}
	}, [configData, landingPageData, ssrConfigData, ssrLandingPageData]);
	
	const finalLandingPageData = landingPageData || ssrLandingPageData;
	const finalConfigData = configData || ssrConfigData;
	
	return (
		<>
			<CssBaseline />
			<SEO
				image={finalLandingPageData?.meta_image || finalConfigData?.fav_icon_full_url}
				businessName={finalConfigData?.business_name}
				configData={finalConfigData}
				title={finalLandingPageData?.meta_title || finalConfigData?.business_name}
				description={finalLandingPageData?.meta_description || finalConfigData?.meta_description}
			/>
			{finalLandingPageData && finalConfigData && (
				<LandingLayout configData={finalConfigData} landingPageData={finalLandingPageData}>
					<LandingPage
						configData={finalConfigData}
						landingPageData={finalLandingPageData}
					/>
				</LandingLayout>
			)}
		</>
	);
};

export default Root;

export const getServerSideProps = async (context) => {
	const { req, res } = context;
	const language = req.cookies.languageSetting;
	
	// Set cache control headers for better performance
	res.setHeader(
		"Cache-Control",
		"public, s-maxage=300, stale-while-revalidate=600"
	);

	try {
		// Use the base URL
		const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://6ammart-dev.6amdev.xyz";
		
		// Create abort controller with timeout
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 3000); // 3 second timeout

		const [configRes, landingPageRes] = await Promise.all([
			fetch(
				`${baseUrl}/api/v1/config`,
				{
					method: "GET",
					headers: {
						"X-software-id": "33571750",
						"X-server": "server",
						"X-localization": language || "en",
						"origin": process.env.NEXT_CLIENT_HOST_URL || "http://localhost:3000",
					},
					signal: controller.signal,
				}
			),
			fetch(
				`${baseUrl}/api/v1/react-landing-page`,
				{
					method: "GET",
					headers: {
						"X-software-id": "33571750",
						"X-server": "server",
						"X-localization": language || "en",
						"origin": process.env.NEXT_CLIENT_HOST_URL || "http://localhost:3000",
					},
					signal: controller.signal,
				}
			),
		]);

		clearTimeout(timeout);

		if (configRes.ok && landingPageRes.ok) {
			const [config, landingPageData] = await Promise.all([
				configRes.json(),
				landingPageRes.json(),
			]);

			return {
				props: {
					configData: config,
					landingPageData: landingPageData,
				},
			};
		}
	} catch (error) {
		console.error("SSR fetch error (will fallback to client-side):", error.message);
	}
	
	// Return null props - client-side will fetch the data
	return {
		props: {
			configData: null,
			landingPageData: null,
		},
	};
};
