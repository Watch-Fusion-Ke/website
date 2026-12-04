"use client";

import { products } from "@wix/stores";
import { useState } from "react";
import Add from "./Add";
import OrderOnWhatsApp from "./OrderOnWhatsApp";

type VariantPrice = { price: number; discountedPrice: number };

const priceOfVariant = (variant: products.Variant): VariantPrice | undefined => {
    const priceData = variant.variant?.convertedPriceData ?? variant.variant?.priceData;
    if (typeof priceData?.price !== "number") return undefined;
    return {
        price: priceData.price,
        discountedPrice: priceData.discountedPrice ?? priceData.price,
    };
};

const formatVariantPrice = (price: number) =>
    new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 }).format(price);

const CustomizeProducts = ({
                               productId,
                               variants,
                               productOptions,
                               productName,
                               productPrice,
                               productDiscountedPrice,
                               productUrl,
                           }: {
    productId: string;
    variants: products.Variant[];
    productOptions: products.ProductOption[];
    productName: string;
    productPrice?: number | null;
    productDiscountedPrice?: number | null;
    productUrl: string;
}) => {
    const [selectedOptions, setSelectedOptions] = useState<{
        [key: string]: string;
    }>({});
    const hasFullSelection = productOptions.every(
        (option) => option.name && selectedOptions[option.name] !== undefined
    );
    const selectedVariant = hasFullSelection
        ? variants.find((variant) =>
              productOptions.every(
                  (option) =>
                      option.name && variant.choices?.[option.name] === selectedOptions[option.name]
              )
          )
        : undefined;
    const matchingVariants = variants.filter((variant) =>
        Object.entries(selectedOptions).every(([key, value]) => variant.choices?.[key] === value)
    );
    const matchingPrices = matchingVariants
        .map(priceOfVariant)
        .filter((price): price is VariantPrice => Boolean(price));
    const matchingPriceKeys = new Set(
        matchingPrices.map(({ price, discountedPrice }) => `${price}:${discountedPrice}`)
    );
    const selectedVariantPrice = selectedVariant
        ? priceOfVariant(selectedVariant)
        : matchingPriceKeys.size === 1
          ? matchingPrices[0]
          : undefined;
    const variantPrices = variants.map(priceOfVariant).filter((price): price is VariantPrice => Boolean(price));
    const hasDifferentPrices = new Set(
        variantPrices.map(({ price, discountedPrice }) => `${price}:${discountedPrice}`)
    ).size > 1;
    const lowestVariantPrice = variantPrices.reduce<number | undefined>(
        (lowest, price) => Math.min(lowest ?? price.discountedPrice, price.discountedPrice),
        undefined
    );
    const fallbackPrice = productPrice ?? undefined;
    const fallbackDiscountedPrice = productDiscountedPrice ?? fallbackPrice;
    const whatsappPrice = selectedVariantPrice?.discountedPrice ?? fallbackDiscountedPrice;
    const missingOptions = productOptions.filter(
        (option) => option.name && selectedOptions[option.name] === undefined
    );
    const availabilityLabel =
        missingOptions.length === 1
            ? `Choose a ${missingOptions[0].name?.toLowerCase()}`
            : "Choose options";
    const stockNumber = selectedVariant
        ? selectedVariant.stock?.quantity ?? (selectedVariant.stock?.inStock ? 9999 : 0)
        : hasFullSelection
          ? 0
          : null;

    const handleOptionSelect = (optionType: string, choice: string) => {
        setSelectedOptions((prev) => ({ ...prev, [optionType]: choice }));
    };

    const isVariantInStock = (choices: { [key: string]: string }) => {
        return variants.some((variant) => {
            const variantChoices = variant.choices;
            if (!variantChoices) return false;

            return (
                Object.entries(choices).every(
                    ([key, value]) => variantChoices[key] === value
                ) &&
                variant.stock?.inStock
            );
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {hasDifferentPrices && !selectedVariantPrice ? (
                <h2 className="font-semibold text-3xl">
                    From KES {formatVariantPrice(lowestVariantPrice ?? fallbackDiscountedPrice ?? 0)}
                </h2>
            ) : hasDifferentPrices && selectedVariantPrice ? (
                selectedVariantPrice.price === selectedVariantPrice.discountedPrice ? (
                    <h2 className="font-semibold text-3xl">KES {formatVariantPrice(selectedVariantPrice.price)}</h2>
                ) : (
                    <div className="flex items-center gap-4">
                        <h3 className="text-xl text-gray-500 line-through">
                            KES {formatVariantPrice(selectedVariantPrice.price)}
                        </h3>
                        <h2 className="font-semibold text-3xl text-brand-navy">
                            KES {formatVariantPrice(selectedVariantPrice.discountedPrice)}
                        </h2>
                    </div>
                )
            ) : fallbackPrice === fallbackDiscountedPrice ? (
                <h2 className="font-semibold text-3xl">KES {fallbackPrice}</h2>
            ) : (
                <div className="flex items-center gap-4">
                    <h3 className="text-xl text-gray-500 line-through">KES {fallbackPrice}</h3>
                    <h2 className="font-semibold text-3xl text-brand-navy">KES {fallbackDiscountedPrice}</h2>
                </div>
            )}

            <div className="h-[2px] bg-gray-100" />

            {productOptions.map((option) => (
                <div className="flex flex-col gap-4" key={option.name}>
                    <h4 className="font-medium">Choose a {option.name}</h4>
                    <ul className="flex items-center gap-3">
                        {option.choices?.map((choice) => {
                            const disabled = !isVariantInStock({
                                ...selectedOptions,
                                [option.name!]: choice.description!,
                            });

                            const selected =
                                selectedOptions[option.name!] === choice.description;

                            const clickHandler = disabled
                                ? undefined
                                : () => handleOptionSelect(option.name!, choice.description!);

                            return option.name === "Color" ? (
                                <li
                                    className="w-8 h-8 rounded-full ring-1 ring-gray-300 relative"
                                    style={{
                                        backgroundColor: choice.value,
                                        cursor: disabled ? "not-allowed" : "pointer",
                                    }}
                                    onClick={clickHandler}
                                    key={choice.description}
                                >
                                    {selected && (
                                        <div className="absolute w-10 h-10 rounded-full ring-2 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                    )}
                                    {disabled && (
                                        <div className="absolute w-10 h-[2px] bg-red-400 rotate-45 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                    )}
                                </li>
                            ) : (
                                <li
                                    className="ring-1 ring-brand-navy text-brand-navy rounded-md py-1 px-4 text-sm"
                                    style={{
                                        cursor: disabled ? "not-allowed" : "pointer",
                                        backgroundColor: selected
                                            ? "var(--choice-on-bg)"
                                            : disabled
                                                ? "rgb(var(--gray-200))"
                                                : "var(--choice-bg)",
                                        color: selected
                                            ? "var(--choice-on-text)"
                                            : disabled
                                                ? "rgb(var(--gray-500))"
                                                : "var(--choice-text)",
                                        boxShadow: disabled ? "none" : "",

                                    }}
                                    key={choice.description}
                                    onClick={clickHandler}
                                >
                                    {choice.description}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
            <div className="flex flex-col gap-3">
                <Add
                    productId={productId}
                    variantId={
                        selectedVariant?._id || "00000000-0000-0000-0000-000000000000"
                    }
                    stockNumber={stockNumber}
                    availabilityLabel={availabilityLabel}
                />
                <OrderOnWhatsApp
                    name={productName}
                    price={whatsappPrice ?? undefined}
                    hasOptions
                    url={productUrl}
                />
            </div>
            {/* COLOR */}
            {/*
          <ul className="flex items-center gap-3">
            <li className="w-8 h-8 rounded-full ring-1 ring-gray-300 cursor-pointer relative bg-red-500">
              <div className="absolute w-10 h-10 rounded-full ring-2 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </li>
            <li className="w-8 h-8 rounded-full ring-1 ring-gray-300 cursor-pointer relative bg-blue-500"></li>
            <li className="w-8 h-8 rounded-full ring-1 ring-gray-300 cursor-not-allowed relative bg-green-500">
              <div className="absolute w-10 h-[2px] bg-red-400 rotate-45 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </li>
          </ul> */}
            {/* OTHERS */}
            {/* <h4 className="font-medium">Choose a size</h4>
      <ul className="flex items-center gap-3">
        <li className="ring-1 ring-brand-navy text-brand-navy rounded-md py-1 px-4 text-sm cursor-pointer">
          Small
        </li>
        <li className="ring-1 ring-brand-navy text-white bg-brand-navy rounded-md py-1 px-4 text-sm cursor-pointer">
          Medium
        </li>
        <li className="ring-1 ring-gray-200 text-white bg-gray-200 rounded-md py-1 px-4 text-sm cursor-not-allowed">
          Large
        </li>
      </ul> */}
        </div>
    );
};

export default CustomizeProducts;
